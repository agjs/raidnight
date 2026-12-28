-- LootDesk: going through a boss's loot for the master looter. One item at a time: roll, hand the item to the
-- winner, wait until it has left the loot window, then the next. It works only while the loot is open, because the
-- open window is the only thing that says what is still there to hand out.
--
-- It runs for the loot that is open when the master looter clicks "Hand out this loot", or for every loot when they
-- turned that on with /rn auto. A hand-over cannot be taken back, so each step needs proof, and without it the item
-- waits for the leader's click:
--   * the plan is one this player pasted, never one that was sent over the raid;
--   * a roll's result is of this corpse (LootDesk.corpse.service.lua), and gives its item once;
--   * a held item goes out once for a corpse, and an item the game did not hand over in time is not tried again;
--   * always on, a roll for an item the plan says nothing about starts only on a boss's loot.
local _, ns = ...
---@class FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@class FeaturesLootDeskAuto
local Auto = ns.module("Features.LootDesk.auto")
---@type FeaturesLootDeskRules
local Rules = ns.module("Features.LootDesk.rules")
---@type FeaturesLootDeskDrops
local Drops = ns.module("Features.LootDesk.drops")
---@type FeaturesLootDeskCorpse
local Corpse = ns.module("Features.LootDesk.corpse")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")

---@type table<integer, "roll"|"give"> what was tried and failed, until the loot is opened again
local skipped = {}
---@type table<string, true> what the master looter was told since the loot was opened
local told = {}
---@type RaidNightLootStamp? the loot the master looter clicked "Hand out this loot" for
local run
---@type { at: RaidNightLootStamp, yes: boolean }? whether the loot opened last is a boss's
local boss
-- The results that gave their item: one result, one hand-over, whatever the game answers afterwards.
---@type table<RaidNightRollResult, true>
local spent = setmetatable({}, { __mode = "k" })

-- Tells the master looter something once for this loot, however many items it is true for.
---@param message string?
local function tell(message)
  if message and not told[message] then
    told[message] = true
    Text.say(message)
  end
end

---@type fun()
local step

-- A moment of quiet first: the game answers a hand-over with several events, and the raid reads the last result.
local function soon()
  Scheduler.debounce("loot-auto", Desk.STEP_SECONDS, step)
end

---@return boolean
local function isRunning()
  return run ~= nil and run.token == Corpse.token
end

---@return boolean
local function isOn()
  return Store.setting("autoLoot") == true or isRunning()
end

-- Why nothing is handed out by itself, or nil. A plan that was sent over the raid shows the reserves, but only a
-- plan this player pasted says who gets an item without their click.
---@return string?
local function whyNot()
  if Current.isMine() then
    return nil
  end
  return Current.plan and "Loot goes out by itself only with a plan you pasted yourself. Paste it with /rn plan."
    or "There is no raid plan, so no loot goes out by itself. Paste it with /rn plan."
end

-- Why no roll may start by itself, or nil.
---@return string?
local function whyNoRoll()
  if not Store.setting("announce") then
    return "Rolls are not said in raid chat, so none starts by itself. Start them on the Loot tab, or type /rn quiet."
  end
  return nil
end

---@param itemId integer
---@return string
local function nameOf(itemId)
  local drop = Drops.find(Desk.drops, itemId)
  return drop and drop.name or "An item"
end

-- Whether to wait for the item given last. One that does not leave the window in time is the leader's from then on:
-- it may still arrive, so giving it again could hand a second copy to the same player.
---@return boolean
local function isWaiting()
  local state, itemId, receiver = Desk.checkGiven()
  if state == "waiting" then
    return true
  end
  if state and itemId then
    Desk.leave(itemId)
    if state == "refused" then
      tell(nameOf(itemId) .. " did not reach " .. receiver .. " in time: give it by click on the Loot tab.")
    end
  end
  return false
end

-- Hands an item over, and uses up what allowed it: the roll's result, or the hold for this corpse.
---@param itemId integer
---@return boolean, string?
local function give(itemId)
  local isHeld, result, at = Desk.info(itemId).heldFor ~= nil, Desk.resultFor(itemId), Corpse.stamp()
  local ok, err = Desk.give(itemId)
  if not ok then
    return false, err
  end
  if isHeld and at.source then
    Desk.leave(itemId, at) -- a second copy of a held item waits for the click
  elseif isHeld then
    skipped[itemId] = "give" -- the game hides the corpse: at least not again while this loot stays open
  elseif result then
    spent[result] = true
  end
  return true
end

---@param task RaidNightNextStep
local function carryOut(task)
  local ok, err
  if task.type == "give" then
    ok, err = give(task.item)
  else
    err = whyNoRoll()
    if not err then
      ok, err = Desk.start(task.item)
    end
  end
  if not ok then
    skipped[task.item] = task.type
    tell(err)
  end
  soon()
end

---@return RaidNightDeskLook
local function look()
  return {
    info = Desk.info,
    result = Desk.resultFor,
    skipped = skipped,
    isLeft = Desk.isLeft,
    isProven = function(result)
      return not spent[result] and Corpse.isSame(Desk.rolledOn(result))
    end,
    openRolls = isRunning() or (boss ~= nil and boss.yes),
  }
end

-- Nothing is left to do by itself: says what waits for the leader, and the click's run is over.
---@param waits RaidNightDeskWaits
local function settle(waits)
  if waits.earlier then
    tell(waits.earlier .. " has an earlier roll result. Give it or roll again on the Loot tab.")
  end
  if waits.unplanned then
    tell("No boss of your plan died just now, so items outside the plan wait for your click.")
  end
  if waits.left then
    tell("What is left of this loot waits for your click on the Loot tab.")
  end
  if run then
    run = nil
    Events.emit("loot")
  end
end

function step()
  if Desk.roll or not isOn() or not (Corpse.isOpen and Api.canGiveLoot()) then
    return
  end
  local drops = Desk.inWindow()
  if #drops == 0 then
    return
  end
  local why = whyNot()
  if why then
    tell(why)
  elseif isWaiting() then
    soon()
  else
    local task, waits = Rules.nextStep(drops, look())
    if task then
      carryOut(task)
    elseif waits then
      settle(waits)
    end
  end
end

local function startOver()
  skipped, told = {}, {}
  soon()
end

-- Turns handing out every loot without a click on or off. A roll that is going on finishes either way.
---@param on boolean
function Desk.setAuto(on)
  Store.set("autoLoot", on)
  startOver()
end

-- The click on "Hand out this loot": goes through the loot that is open now, until it is settled or closed.
-- Returns true, or false and a sentence to show.
---@return boolean, string?
function Desk.handOut()
  if not (Corpse.isOpen and Api.canGiveLoot()) then
    return false, "Open the loot as master looter first."
  end
  local why = whyNot()
  if why then
    return false, why
  end
  run = Corpse.stamp()
  startOver()
  return true
end

-- What the Loot tab says about handing out the open loot: "offer" the click, "running" after it, "always" when
-- every loot is handed out, nil when there is nothing to hand out or it is not this player's to do.
---@return "offer"|"running"|"always"|nil
function Desk.autoState()
  if not (Corpse.isOpen and Api.canGiveLoot() and Current.isMine() and #Desk.inWindow() > 0) then
    return nil
  end
  if Store.setting("autoLoot") then
    return "always"
  end
  return isRunning() and "running" or "offer"
end

local function onLootOpened()
  local wasBoss = boss ~= nil and boss.yes and Corpse.isSame(boss.at)
  local isBoss = wasBoss or Rules.isBossLoot(Store.session(), Current.index, Api.now(), Desk.BOSS_LOOT_SECONDS)
  boss = { at = Corpse.stamp(), yes = isBoss }
  run = nil
  startOver()
end

---@param _ string
---@param slot integer?
local function onSlotCleared(_, slot)
  Desk.slotCleared(slot)
  soon()
end

local function onLootClosed()
  local inDoubt, at = Desk.closeGiven()
  if inDoubt then
    Desk.leave(inDoubt, at)
  end
  if run and Desk.roll then
    tell("The loot closed. Open it and click Hand out this loot to go on.")
  end
  run = nil
  Events.emit("loot")
end

-- A roll ended, or an item reached its winner. With the loot closed, the winner still has to get the item.
local function onLootChanged()
  if Desk.roll then
    return
  end
  if Corpse.isOpen then
    soon()
  elseif Store.setting("autoLoot") and Current.isMine() then
    local winner = Desk.waitingWinner()
    tell(winner and ("Open the loot again to give " .. winner .. " the item and go on.") or nil)
  end
end

function Auto.init()
  Events.on("LOOT_OPENED", onLootOpened)
  Events.on("LOOT_CLOSED", onLootClosed)
  Events.on("LOOT_SLOT_CLEARED", onSlotCleared)
  Events.subscribe("loot", onLootChanged)
  Events.subscribe("plan", startOver)
end
