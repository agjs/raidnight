-- LootDesk: which things in a loot window are the desk's business. Pure.
---@class RaidNightDrop
---@field id integer
---@field link string
---@field name string

local _, ns = ...
---@class FeaturesLootDeskDrops
local Drops = ns.module("Features.LootDesk.drops")
---@type FeaturesLoot
local Loot = ns.module("Features.Loot")

---@param info RaidNightPlanItem
---@return boolean
local function isPlanned(info)
  return #info.reserved > 0 or info.heldFor ~= nil or info.price ~= nil
end

-- The items worth handing out: everything the plan says something about, and anything of `minQuality` or better.
--   slots: { { link }, ... }; infoFor(itemId): what the plan says; qualityOf(slot): the item's quality.
-- Returns the drops { { id, link, name }, ... } and the set of their item ids.
---@param slots RaidNightLootSlot[]
---@param infoFor fun(itemId: integer): RaidNightPlanItem
---@param qualityOf fun(slot: RaidNightLootSlot): integer
---@param minQuality integer
---@return RaidNightDrop[] drops
---@return table<integer, true> dropped
function Drops.pick(slots, infoFor, qualityOf, minQuality)
  local drops, dropped = {}, {}
  for i = 1, #slots do
    local link = slots[i].link
    local id = Loot.itemId(link)
    if id then
      local planned = isPlanned(infoFor(id))
      local quality = qualityOf(slots[i])
      if planned or quality >= minQuality then
        drops[#drops + 1] = { id = id, link = link, name = Loot.itemName(link) or ("Item " .. id) }
        dropped[id] = true
      end
    end
  end
  return drops, dropped
end

---@param drops RaidNightDrop[]
---@param itemId integer
---@return RaidNightDrop?
function Drops.find(drops, itemId)
  for i = 1, #drops do
    if drops[i].id == itemId then
      return drops[i]
    end
  end
  return nil
end

-- The drops that still wait for someone: each award made at or after `since` takes one copy of its item off the
-- list. Without `since` (the drops are from before a reload) nothing can be told apart, and all of them wait.
---@param drops RaidNightDrop[]
---@param awards RaidNightAward[]
---@param since number?
---@return RaidNightDrop[]
function Drops.waiting(drops, awards, since)
  if not since then
    return drops
  end
  local gone = {}
  for i = 1, #awards do
    if awards[i].t >= since then
      gone[awards[i].i] = (gone[awards[i].i] or 0) + 1
    end
  end
  local out = {}
  for i = 1, #drops do
    local id = drops[i].id
    if (gone[id] or 0) > 0 then
      gone[id] = gone[id] - 1
    else
      out[#out + 1] = drops[i]
    end
  end
  return out
end

-- Forgets the finished rolls of items that are not among the new drops: they belong to an earlier boss.
-- The item being rolled for right now keeps its result.
---@param results table<integer, RaidNightDeskResult>
---@param dropped table<integer, true>
---@param rollingId integer?
function Drops.forgetEarlier(results, dropped, rollingId)
  for itemId in pairs(results) do
    if not dropped[itemId] and itemId ~= rollingId then
      results[itemId] = nil
    end
  end
end

-- The items below `minQuality` and at least `lesserQuality` that the plan says nothing about: uncommon and rare
-- things the leader gives away by hand. Returns { { id, link, name, quality }, ... }.
---@param slots RaidNightLootSlot[]
---@param infoFor fun(itemId: integer): RaidNightPlanItem
---@param qualityOf fun(slot: RaidNightLootSlot): integer
---@param lesserQuality integer
---@param minQuality integer
---@return RaidNightLesserDrop[]
function Drops.lesser(slots, infoFor, qualityOf, lesserQuality, minQuality)
  local out = {}
  for i = 1, #slots do
    local link = slots[i].link
    local id = Loot.itemId(link)
    local quality = qualityOf(slots[i])
    if id and quality >= lesserQuality and quality < minQuality and not isPlanned(infoFor(id)) then
      out[#out + 1] = { id = id, link = link, name = Loot.itemName(link) or ("Item " .. id), quality = quality }
    end
  end
  return out
end
