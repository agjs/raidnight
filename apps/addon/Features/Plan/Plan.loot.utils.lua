-- What the plan says about an item. Pure.
local _, ns = ...
---@class FeaturesPlan
local Plan = ns.module("Features.Plan")

---@param plan RaidNightPlan
---@param reserve RaidNightPlanReserve?
---@return RaidNightPlanPlayer[]
local function reservedBy(plan, reserve)
  local players = {}
  if reserve then
    for i = 1, #reserve.p do
      players[#players + 1] = plan.players[reserve.p[i]]
    end
    for i = 1, #(reserve.x or {}) do
      players[#players + 1] = plan.players[reserve.x[i]] -- once more for every extra reserve
    end
  end
  return players
end

-- Plan.item(plan, index, itemId) -> { reserved = players, heldFor = player or nil, price = gold or nil }.
-- A player who reserved the item twice is in `reserved` twice.
-- An item with a price is sold by the raid: it is not rolled for.
---@param plan RaidNightPlan
---@param index RaidNightPlanIndex
---@param itemId integer
---@return RaidNightPlanItem
function Plan.item(plan, index, itemId)
  local result = { reserved = reservedBy(plan, index.reserves[itemId]) }
  local hold = index.holds[itemId]
  if hold then
    result.heldFor = plan.players[hold.p]
  end
  local sale = index.sales[itemId]
  if sale then
    result.price = sale.g
  end
  return result
end
