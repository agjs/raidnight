-- Desk: the raid leader's loot desk. Shows what dropped with who reserved it, runs one roll at a time, and hands
-- the item out. The rules of a roll are in Features/Loot; these files connect them to the game.
-- This file holds what the desk knows and reads the loot window; LootDesk.roll.service.lua runs the rolls and
-- LootDesk.give.service.lua hands items out,
-- and LootDesk.auto.service.lua does both by itself for the master looter.
---@class RaidNightDeskInfo
---@field reserved string[] full names
---@field heldFor string?
---@field price number?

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
  return Drops.pick(Api.lootSlots(), planInfo, qualityOf, Desk.MIN_QUALITY)
end

-- A roll is for one copy on one corpse: when the same item drops from another corpse, it is rolled for again.
---@param source string?
local function forgetOtherCorpse(source)
  local saved = Store.db.desk
  if source and saved.source and source ~= saved.source then
    Drops.forgetEarlier(Desk.results, {}, Desk.roll and Desk.roll.i)
    Desk.forgetGiven()
  end
  saved.source = source
end

local function onLootOpened()
  local drops, dropped = Desk.inWindow()
  -- an empty or uninteresting loot window (a trash mob) does not replace the boss's drops
  if #drops == 0 then
    return
  end
  forgetOtherCorpse(Api.lootSource())
  Desk.drops = drops
  Store.db.desk.drops = drops
  Drops.forgetEarlier(Desk.results, dropped, Desk.roll and Desk.roll.i)
  Events.emit("loot")
end

function Desk.init()
  Desk.drops = Store.db.desk.drops
  -- The saved results are the ones this desk wrote (LootDesk.roll.service.lua), `how` included, so the shapes agree.
  Desk.results = Store.db.desk.results --[[@as table<integer, RaidNightDeskResult>]]
  Events.on("LOOT_OPENED", onLootOpened)
  Rolls.init()
  Auto.init()
end
