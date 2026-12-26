-- Tooltip: adds who reserved an item, and who it is held for, to the item's tooltip.
local _, ns = ...
---@class FeaturesTooltip
local Tooltip = ns.module("Features.Tooltip")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")

---@param tooltip table
---@param itemId integer
local function addLines(tooltip, itemId)
  local lines = Tooltip.lines(Current.plan, Current.index, itemId)
  for i = 1, #lines do
    Api.addTooltipLine(tooltip, Text.color(lines[i][2], lines[i][1]))
  end
end

function Tooltip.init()
  Api.onItemTooltip(addLines)
end
