-- The lines an item's tooltip gets. Pure.
local _, ns = ...
---@class FeaturesTooltip
local Tooltip = ns.module("Features.Tooltip")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

-- A player who reserved the item twice is named once, with "x2".
---@param reserved RaidNightPlanPlayer[]
---@return string[]
local function reservedLine(reserved)
  local names = {}
  for i = 1, #reserved do
    names[i] = Plan.fullName(reserved[i])
  end
  return { "Raid Night: reserved by " .. Text.list(Text.counted(names)), "brass" }
end

-- The lines to add for an item, as plain rows: { { text, color }, ... }.
---@param plan RaidNightPlan?
---@param index RaidNightPlanIndex?
---@param itemId integer
---@return string[][]
function Tooltip.lines(plan, index, itemId)
  local lines = {}
  if not plan or not index then
    return lines
  end
  local info = Plan.item(plan, index, itemId)
  if info.heldFor then
    lines[#lines + 1] = { "Raid Night: held for " .. Plan.fullName(info.heldFor), "brass" }
  end
  if info.price then
    lines[#lines + 1] = { "Raid Night: for sale at " .. info.price .. " gold", "brass" }
  end
  if #info.reserved > 0 then
    lines[#lines + 1] = reservedLine(info.reserved)
  end
  return lines
end
