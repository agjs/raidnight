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

-- A list of player numbers: each must point at a player, and none may be there more than `most` times.
---@param list any
---@param count integer
---@param most integer
---@return integer[]?
local function numbers(list, count, most)
  if type(list) ~= "table" then
    return nil
  end
  local out, seen = {}, {}
  for i = 1, #list do
    local number = list[i]
    if not Check.isInteger(number) or number < 1 or number > count or (seen[number] or 0) >= most then
      return nil
    end
    seen[number] = (seen[number] or 0) + 1
    out[#out + 1] = number
  end
  return out
end

-- A list of player numbers: each must point at a player, and none may repeat.
---@param list any
---@param count integer
---@return integer[]?
function Check.playerNumbers(list, count)
  return numbers(list, count, 1)
end

-- The players who reserved one item. A player with two reserves on the item is in the list twice, and is kept
-- twice: every time a player is named is one roll for the item.
---@param list any
---@param count integer
---@return integer[]?
function Check.reserverNumbers(list, count)
  return numbers(list, count, Plan.MAX_RESERVES_EACH)
end
