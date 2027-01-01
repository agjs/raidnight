-- The small checks every part of a plan is read with. Pure.
local _, ns = ...
---@class FeaturesPlanCheck
local Check = ns.module("Features.Plan.Check")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

---@param value any
---@return boolean
function Check.isInteger(value)
  return type(value) == "number" and value == math.floor(value)
end

-- A string that is not empty and not longer than `max` (80 when not given), or nil.
---@param value any
---@param max integer?
---@return string?
function Check.text(value, max)
  if type(value) ~= "string" or value == "" or #value > (max or 80) then
    return nil
  end
  return value
end

-- A list of player numbers: each must point at a player, and none may repeat.
---@param list any
---@param count integer
---@return integer[]?
function Check.playerNumbers(list, count)
  if type(list) ~= "table" then
    return nil
  end
  local out, seen = {}, {}
  for i = 1, #list do
    local number = list[i]
    if not Check.isInteger(number) or number < 1 or number > count or seen[number] then
      return nil
    end
    seen[number] = true
    out[#out + 1] = number
  end
  return out
end

-- The extra reserves on one item: a player's number once for every reserve past their first. Each must be one of
-- the item's reservers, and nobody may have more than Plan.MAX_RESERVES_EACH reserves on the item in all.
-- Returns the list (empty when there is none), or nil when it cannot be read.
---@param list any
---@param reservers integer[]
---@return integer[]?
function Check.extraReserves(list, reservers)
  if list == nil then
    return {}
  elseif type(list) ~= "table" then
    return nil
  end
  local out, held = {}, {}
  for i = 1, #reservers do
    held[reservers[i]] = 1
  end
  for i = 1, #list do
    local number = list[i]
    if not held[number] or held[number] >= Plan.MAX_RESERVES_EACH then
      return nil
    end
    held[number] = held[number] + 1
    out[#out + 1] = number
  end
  return out
end
