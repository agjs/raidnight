-- Desk: the raid leader's loot desk. Shows what dropped with who reserved it, runs one roll at a time, and hands
-- the item out. The rules of a roll are in Features/Loot; these files connect them to the game.
-- This file holds what the desk knows and reads the loot window; LootDesk.roll.service.lua runs the rolls and
-- LootDesk.give.service.lua hands items out, LootDesk.corpse.service.lua knows which loot is open,
-- and LootDesk.auto.service.lua rolls and hands out by itself for the master looter.
---@class RaidNightDeskInfo
---@field reserved string[] full names; a player who reserved the item twice is in it twice
---@field heldFor string?
---@field price number?

-- An uncommon or rare item nobody reserved.
---@class RaidNightLesserDrop: RaidNightDrop
---@field quality integer

---@class RaidNightDeskResult: RaidNightRollResult
---@field rolls RaidNightRollRow[]
---@field how RaidNightHow
---@field t number

local _, ns = ...
---@class FeaturesLootDesk
---@field drops RaidNightDrop[]
---@field roll RaidNightRoll?
---@field results table<integer, RaidNightDeskResult>
local Desk = ns.module("Features.LootDesk")
---@type FeaturesLootDeskDrops
local Drops = ns.module("Features.LootDesk.drops")
---@type FeaturesLootDeskRoll
local Rolls = ns.module("Features.LootDesk.roll")
---@type FeaturesLootDeskAuto
local Auto = ns.module("Features.LootDesk.auto")
---@type FeaturesLootDeskLesser
local Lesser = ns.module("Features.LootDesk.lesser")
---@type FeaturesLootDeskCorpse
local Corpse = ns.module("Features.LootDesk.corpse")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type FeaturesLoot
local Loot = ns.module("Features.Loot")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")

-- The drops and the finished rolls are kept in the saved data (Store.db.desk), so a reload in the middle of
-- handing out loot loses nothing. Desk.init points these at the saved tables.
Desk.drops = {} -- what the last loot window held: { { id, link, name }, ... }
Desk.roll = nil -- the roll going on now
Desk.results = {} -- finished rolls by item id: { winners, high, rolls, how, t }

---@type table<integer, true> items left to the leader while the game did not say which corpse the loot is from
local leftUnknown = {}
---@type number? when the drops were read from a loot window; nil for drops that come from the saved data
local droppedAt

---@param itemId integer
---@return RaidNightPlanItem
local function planInfo(itemId)
  if not Current.plan then
    return { reserved = {} }
  end
  return Plan.item(Current.plan, Current.index, itemId)
end

---@param players RaidNightPlanPlayer[]
---@return string[]
local function names(players)
  local out = {}
  for i = 1, #players do
    out[i] = Plan.fullName(players[i])
  end
  return out
end

-- What the plan says about a dropped item:
-- { reserved = { full names }, heldFor = full name or nil, price = gold or nil }.
---@param itemId integer
---@return RaidNightDeskInfo
function Desk.info(itemId)
  local info = planInfo(itemId)
  return {
    reserved = names(info.reserved),
    heldFor = info.heldFor and Plan.fullName(info.heldFor) or nil,
    price = info.price,
  }
end

-- The drops nobody has got yet: what the last loot window held, less what was handed out or looted since. This
-- is what the Loot tab lists; `Desk.drops` stays what the window held.
---@return RaidNightDrop[]
function Desk.waiting()
  local session = Store.session()
  return Drops.waiting(Desk.drops, session and session.loot or {}, droppedAt)
end

-- What a dropped item is called, for a sentence about it.
---@param itemId integer
---@return string
function Desk.dropName(itemId)
  local drop = Drops.find(Desk.drops, itemId)
  return drop and drop.name or "An item"
end

-- The finished roll for an item, if there is one.
---@param itemId integer
---@return RaidNightDeskResult?
function Desk.resultFor(itemId)
  return Desk.results[itemId]
end

-- The item went to its winner: the roll is used up. A second copy of the item is rolled for again.
---@param itemId integer
function Desk.consume(itemId)
  if Desk.results[itemId] then
    Desk.results[itemId] = nil
    Events.emit("loot")
  end
end

-- the loot slot knows the quality; the item's own data may not be loaded yet, and the link's color is last
---@param slot RaidNightLootSlot
---@return integer
local function qualityOf(slot)
  return slot.quality or Api.itemQuality(slot.link) or Loot.linkQuality(slot.link) or 0
end

-- The items in the open loot window that are the desk's business, and the set of their ids.
---@return RaidNightDrop[] drops
---@return table<integer, true> dropped
function Desk.inWindow()
  local least = Desk.lesserMode() == "roll" and Desk.LESSER_QUALITY or Desk.MIN_QUALITY
  return Drops.pick(Api.lootSlots(), planInfo, qualityOf, least)
end

-- What to do with uncommon and rare items nobody reserved: "ask" lists them for the leader, "me" gives them to the
-- master looter, "roll" rolls for them like for anything else.
---@return "ask"|"me"|"roll"
function Desk.lesserMode()
  local mode = Store.setting("lesser")
  return (mode == "me" or mode == "roll") and mode or "ask"
end

-- The uncommon and rare items in the open loot that nobody reserved, for the master looter to give away by hand.
-- None while the loot is closed, and none when they are rolled for like the rest.
---@return RaidNightLesserDrop[]
function Desk.lesser()
  if not Api.canGiveLoot() or Desk.lesserMode() == "roll" then
    return {}
  end
  return Drops.lesser(Api.lootSlots(), planInfo, qualityOf, Desk.LESSER_QUALITY, Desk.MIN_QUALITY)
end

-- Whether a loot window is open right now.
---@return boolean
function Desk.lootIsOpen()
  return Corpse.isOpen
end

-- Leaves an item to the leader: the desk neither gives it nor rolls for it by itself again on this corpse. It is
-- saved with the corpse's id, so a reload does not undo it. When the game hides the id, nothing can show that later
-- loot is another corpse's, and the item stays the leader's until the game is reloaded.
-- `at` is the loot the item is on, when that is not the loot open now.
---@param itemId integer
---@param at RaidNightLootStamp?
function Desk.leave(itemId, at)
  local source = (at or Corpse.stamp()).source
  if source and source == Store.db.desk.source then
    Store.db.desk.byHand[itemId] = true
  else
    leftUnknown[itemId] = true
  end
end

---@param itemId integer
---@return boolean
function Desk.isLeft(itemId)
  return Store.db.desk.byHand[itemId] == true or leftUnknown[itemId] == true
end

-- A roll is for one copy on one corpse: when the same item drops from another corpse, it is rolled for again, and
-- what was left to the leader on the corpse before is not left to them on this one.
---@param source string?
local function forgetOtherCorpse(source)
  local saved = Store.db.desk
  if source and saved.source and source ~= saved.source then
    Drops.forgetEarlier(Desk.results, {}, Desk.roll and Desk.roll.i)
    Desk.forgetGiven()
    saved.byHand, leftUnknown = {}, {}
  end
  saved.source = source or saved.source
end

-- Takes new drops as what there is to hand out: the ones of the loot window, or the ones the leader's addon told
-- of. Finished rolls of items that are not among them belong to an earlier boss and go.
---@param drops RaidNightDrop[]
---@param dropped table<integer, true>
function Desk.setDrops(drops, dropped)
  Desk.drops = drops
  Store.db.desk.drops = drops
  droppedAt = Api.now()
  Store.db.desk.at = droppedAt
  Drops.forgetEarlier(Desk.results, dropped, Desk.roll and Desk.roll.i)
  Events.emit("loot")
end

local function onLootOpened()
  local drops, dropped = Desk.inWindow()
  -- an empty or uninteresting loot window (a trash mob) does not replace the boss's drops
  if #drops == 0 then
    Events.emit("loot") -- the window may still hold lesser items for the leader
    return
  end
  forgetOtherCorpse(Api.lootSource())
  Desk.setDrops(drops, dropped)
  Events.emit("drops", drops)
end

-- Saved drops and rolls from another raid night are not tonight's loot: without a time, or older than the desk
-- keeps them, they go.
local function forgetAnotherNight()
  local saved = Store.db.desk
  if not saved.at or Api.now() - saved.at > Desk.KEEP_SECONDS then
    saved.drops, saved.results, saved.byHand = {}, {}, {}
    saved.source, saved.at = nil, nil
  end
end

-- Points the desk at the saved data in use and drops a roll that is going on: at start-up, and when test mode
-- swaps the data under the addon.
function Desk.reload()
  forgetAnotherNight()
  Desk.drops = Store.db.desk.drops
  -- The saved results are the ones this desk wrote (LootDesk.roll.service.lua), `how` included, so the shapes agree.
  Desk.results = Store.db.desk.results --[[@as table<integer, RaidNightDeskResult>]]
  leftUnknown, droppedAt = {}, nil
  Desk.forgetGiven()
  Corpse.reset()
  Rolls.cancel()
  Auto.reset()
end

function Desk.init()
  Desk.reload()
  Corpse.init()
  Events.on("LOOT_OPENED", onLootOpened)
  Rolls.init()
  Auto.init()
  Lesser.init()
end
