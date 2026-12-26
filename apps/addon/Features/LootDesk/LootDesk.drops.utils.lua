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
