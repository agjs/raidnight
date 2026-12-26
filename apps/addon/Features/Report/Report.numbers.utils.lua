-- From person keys, as a session stores them, to the person numbers of a report. Pure.
local _, ns = ...
---@class FeaturesReportNumbers
local Numbers = ns.module("Features.Report.Numbers")

-- The numbers of the listed keys, in the same order.
---@param keys string[]
---@param numberOf table<string, integer>
---@return integer[]
function Numbers.list(keys, numberOf)
  local out = {}
  for i = 1, #keys do
    local number = numberOf[keys[i]]
    if number then
      out[#out + 1] = number
    end
  end
  return out
end

-- { [key] = amount } as { { number, amount }, ... }, by number.
---@param map table<string, number>
---@param numberOf table<string, integer>
---@return number[][]
function Numbers.amounts(map, numberOf)
  local rows = {}
  for key, amount in pairs(map) do
    local number = numberOf[key]
    if number then
      rows[#rows + 1] = { number, amount }
    end
  end
  table.sort(rows, function(left, right)
    return left[1] < right[1]
  end)
  return rows
end
