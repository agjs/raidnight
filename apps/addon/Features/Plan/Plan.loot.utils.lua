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

-- The name of the boss at a position of the raid (`bosses[].p`), or nil when the plan has none there.
---@param plan RaidNightPlan
---@param position integer?
---@return string?
function Plan.bossAt(plan, position)
  for i = 1, #plan.bosses do
    if plan.bosses[i].p == position then
      return plan.bosses[i].n
    end
  end
  return nil
end

-- What one player has in the plan: the items they reserved, each with how often, and the items held for them.
---@param plan RaidNightPlan
---@param number integer the player's number
---@return { item: RaidNightPlanReserve, times: integer }[] reserved
---@return RaidNightPlanHold[] held
function Plan.itemsOf(plan, number)
  local reserved, held = {}, {}
  for i = 1, #plan.reserves do
    local reserve, times = plan.reserves[i], 0
    for _, list in ipairs({ reserve.p, reserve.x or {} }) do
      for j = 1, #list do
        times = times + (list[j] == number and 1 or 0)
      end
    end
    if times > 0 then
      reserved[#reserved + 1] = { item = reserve, times = times }
    end
  end
  for i = 1, #plan.holds do
    if plan.holds[i].p == number then
      held[#held + 1] = plan.holds[i]
    end
  end
  return reserved, held
end

-- The names of the bosses one player sits out, in the raid's order.
---@param plan RaidNightPlan
---@param number integer the player's number
---@return string[]
function Plan.sitsOut(plan, number)
  local out = {}
  for i = 1, #plan.bosses do
    local playing = false
    for _, other in ipairs(plan.bosses[i]["in"]) do
      playing = playing or other == number
    end
    if not playing then
      out[#out + 1] = plan.bosses[i].n
    end
  end
  return out
end
