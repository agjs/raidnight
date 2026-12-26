-- Loot: what an item link says about its item. Pure.
local _, ns = ...
---@class FeaturesLoot
local Loot = ns.module("Features.Loot")
---@type FeaturesLootConstants
local Constants = ns.module("Features.Loot.constants")

-- The item id in an item link ("|cff...|Hitem:17064:0:...|h[Shard of the Scale]|h|r"), or nil.
---@param link string?
---@return integer?
function Loot.itemId(link)
  if type(link) ~= "string" then
    return nil
  end
  local id = link:match("|Hitem:(%d+)") or link:match("^item:(%d+)")
  return id and tonumber(id) or nil
end

-- The item's name as written inside a link, or nil.
---@param link string?
---@return string?
function Loot.itemName(link)
  if type(link) ~= "string" then
    return nil
  end
  return link:match("|h%[(.-)%]|h")
end

-- The quality an item link shows by its color, for when the client has not loaded the item yet:
-- 0 poor, 1 common, 2 uncommon, 3 rare, 4 epic, 5 legendary. Nil when the link does not say.
---@param link string?
---@return integer?
function Loot.linkQuality(link)
  if type(link) ~= "string" then
    return nil
  end
  local named = link:match("|cnIQ(%d):")
  if named then
    return tonumber(named)
  end
  local color = link:match("|c%x%x(%x%x%x%x%x%x)|H")
  return color and Constants.QUALITY_BY_COLOR[color:lower()] or nil
end
