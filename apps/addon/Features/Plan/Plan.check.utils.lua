-- The small checks every part of a plan is read with. Pure.
local _, ns = ...
---@class FeaturesPlanCheck
local Check = ns.module("Features.Plan.Check")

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
