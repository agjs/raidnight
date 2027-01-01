-- LootDesk: what a player who does not hand out the loot sees of the leader's desk. The leader's addon tells the
-- raid's addons what dropped, which item is rolled for and how the roll ended (Features/Sync); this file keeps
-- that as a desk of its own, so the Loot tab shows the same roll to everyone. The rolls themselves are heard from
-- the game's chat by every player's own addon. Nothing here gives or announces anything.
local _, ns = ...
---@class FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type FeaturesLoot
local Loot = ns.module("Features.Loot")
---@type FeaturesLootDeskDrops
local Drops = ns.module("Features.LootDesk.drops")

-- The link of an item that is known by its id and name only: enough for the game's tooltip and for the row.
---@param itemId integer
---@param name string
---@return string
local function linkOf(itemId, name)
  return "|cffa335ee|Hitem:" .. itemId .. ":0:0:0:0:0:0:0|h[" .. name .. "]|h|r"
end

-- Whether this player runs a desk of their own right now: the open loot is theirs to hand out, or a roll they
-- started is going. What another addon tells is then not taken.
---@return boolean
local function hasOwnDesk()
  return Api.canGiveLoot() or (Desk.roll ~= nil and not Desk.roll.following)
end

-- The leader's addon says what dropped.
---@param items { id: integer, name: string }[]
function Desk.followDrops(items)
  if hasOwnDesk() or #items == 0 then
    return
  end
  local drops, dropped = {}, {}
  for index, item in ipairs(items) do
    drops[index] = { id = item.id, link = linkOf(item.id, item.name), name = item.name }
    dropped[item.id] = true
  end
  Desk.setDrops(drops, dropped)
end

-- The leader's addon says that a roll started. `allowed` is who may roll when the leader's addon named them (a
-- roll-off of a tie); a reserve roll without names is for the players this addon's own plan names.
---@param leader string
---@param itemId integer
---@param name string
---@param seconds number
---@param reserved boolean
---@param allowed string[]?
function Desk.followRoll(leader, itemId, name, seconds, reserved, allowed)
  if hasOwnDesk() then
    return
  end
  local who = allowed
  if not who and reserved then
    who = Desk.info(itemId).reserved
  end
  local now = Api.now()
  local roll = Loot.newRoll(itemId, name, who, now)
  local drop = Drops.find(Desk.drops, itemId)
  roll.following, roll.reserved = leader, reserved
  -- names come with a roll-off only: the window then says that this is a tie
  roll.link, roll.rerolls, roll.ends = drop and drop.link or linkOf(itemId, name), allowed and 1 or 0, now + seconds
  Desk.roll = roll
  -- should the leader's last word get lost, the roll does not stay open here for ever
  Scheduler.after(seconds + Desk.FOLLOW_GRACE_SECONDS, function()
    if Desk.roll == roll then
      Desk.roll = nil
      Events.emit("loot")
    end
  end)
  Events.emit("loot")
end

-- The roll this player watches for an item, or nil.
---@param itemId integer
---@return RaidNightRoll?
local function watched(itemId)
  local roll = Desk.roll
  return roll and roll.following and roll.i == itemId and roll or nil
end

-- The leader's addon says how a roll ended. The rolls this addon heard itself are kept with the result.
---@param itemId integer
---@param winners string[]
---@param high number
---@param tier RaidNightRollTier
function Desk.followEnd(itemId, winners, high, tier)
  if hasOwnDesk() then
    return
  end
  local roll = watched(itemId)
  if roll then
    roll.open = false
    Desk.roll = nil
  end
  local how = (roll and roll.reserved) and "reserve" or "roll"
  Desk.results[itemId] =
    { winners = winners, high = high, tier = tier, rolls = roll and roll.rolls or {}, how = how, t = Api.now() }
  Events.emit("loot")
end

-- The leader called the roll off.
---@param itemId integer
function Desk.followCancel(itemId)
  if watched(itemId) then
    Desk.roll = nil
    Events.emit("loot")
  end
end
