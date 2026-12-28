-- LootDesk: going through a boss's loot without clicks, for the master looter. One item at a time: roll, hand the item
-- to the winner, wait until it has left the loot window, then the next. It works only while the loot is open, because
-- the open window is the only thing that says what is still there to hand out.
local _, ns = ...
---@class FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@class FeaturesLootDeskAuto
local Auto = ns.module("Features.LootDesk.auto")
---@type FeaturesLootDeskRules
local Rules = ns.module("Features.LootDesk.rules")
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

---@type table<integer, "roll"|"give"> what is left to the leader until the loot is opened again
local left = {}
---@type string?
local lastSaid
---@type boolean whether the loot opened last held anything for the desk, with the player as master looter
local isOurs = false

-- Tells the master looter something once, however many items it is true for.
---@param message string?
local function tell(message)
  if message and message ~= lastSaid then
    lastSaid = message
    Text.say(message)
  end
end

---@type fun()
local step

-- A moment of quiet first: the game answers a hand-over with several events, and the raid reads the last result.
local function soon()
  Scheduler.debounce("loot-auto", Desk.STEP_SECONDS, step)
end

-- Whether to wait for the item given last. One that never leaves the window is left to the leader.
---@return boolean
local function isWaiting()
  local state, itemId, receiver = Desk.checkGiven()
  if state == "refused" and itemId then
    left[itemId] = "give"
    tell("The game did not give the item to " .. receiver .. ". Their bags may be full. Open the loot again to retry.")
  end
  return state == "waiting"
end

-- Why no roll may start by itself, or nil.
---@return string?
local function whyNoRoll()
  if not Current.plan then
    return "There is no raid plan, so the reserves are not known and no roll starts by itself. Paste it with /rn plan."
  end
  if not Store.setting("announce") then
    return "Rolls are not said in raid chat, so none starts by itself. Start them on the Loot tab, or type /rn quiet."
  end
  return nil
end

---@param task RaidNightNextStep
local function carryOut(task)
  local ok, err
  if task.type == "give" then
    ok, err = Desk.give(task.item)
  else
    err = whyNoRoll()
    if not err then
      ok, err = Desk.start(task.item)
    end
  end
  if not ok then
    left[task.item] = task.type
    tell(err)
  end
  soon()
end

-- The loot was closed during a roll: the winner still has to get the item.
local function remind()
  local winner = Desk.waitingWinner()
  if winner then
    tell("Open the loot again to give " .. winner .. " the item and go on.")
  end
end

function step()
  if not isOurs or not Store.setting("autoLoot") or Desk.roll then
    return
  end
  if not Api.canGiveLoot() then
    remind()
  elseif isWaiting() then
    soon()
  else
    local task = Rules.nextStep(Desk.inWindow(), Desk.info, Desk.resultFor, left)
    if task then
      carryOut(task)
    end
  end
end

local function startOver()
  left, lastSaid = {}, nil
  soon()
end

-- Turns the automatic rolls and hand-overs on or off. A roll that is going on finishes either way.
---@param on boolean
function Desk.setAuto(on)
  Store.set("autoLoot", on)
  startOver()
end

local function onLootOpened()
  isOurs = Api.canGiveLoot() and #Desk.inWindow() > 0
  if isOurs then
    Desk.checkGiven() -- opening the loot again is the retry: an item that was refused before is offered again
    startOver()
  end
end

-- A roll ended, or an item reached its winner.
local function onLootChanged()
  if not Desk.roll then
    soon()
  end
end

function Auto.init()
  Events.on("LOOT_OPENED", onLootOpened)
  Events.on("LOOT_SLOT_CLEARED", soon)
  Events.subscribe("loot", onLootChanged)
  Events.subscribe("plan", startOver)
end
