-- The plan as it is sent to other players' addons: the same plan without the item names, which the game
-- supplies itself. A long reserve list is mostly names, so this makes the transfer much shorter. Pure.
local _, ns = ...
---@class FeaturesPlan
local Plan = ns.module("Features.Plan")

---@param list {i: integer, p: integer|integer[], x: integer[]?, b: integer?}[]
---@return table[]
local function withoutNames(list)
  local out = {}
  for i = 1, #list do
    out[i] = { i = list[i].i, p = list[i].p, x = list[i].x, b = list[i].b }
  end
  return out
end

---@param sales RaidNightPlanSale[]
---@return table[]
local function salesWithoutNames(sales)
  local out = {}
  for i = 1, #sales do
    out[i] = { i = sales[i].i, g = sales[i].g }
  end
  return out
end

---@param plan RaidNightPlan
---@return table
function Plan.forSharing(plan)
  local copy = {}
  for key, value in pairs(plan) do
    copy[key] = value
  end
  copy.reserves = withoutNames(plan.reserves)
  copy.holds = withoutNames(plan.holds)
  copy.sales = salesWithoutNames(plan.sales)
  return copy
end
