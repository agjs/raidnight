-- Which loot is recorded, and how a player got it. Pure.
local _, ns = ...
---@class FeaturesRecorder
local Recorder = ns.module("Features.Recorder")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

---@param index RaidNightPlanIndex?
---@param itemId integer
---@return boolean
local function isPlanned(index, itemId)
  return index ~= nil and (index.reserves[itemId] ~= nil or index.holds[itemId] ~= nil or index.sales[itemId] ~= nil)
end

-- True for an item the plan names, and for any item that is good enough.
---@param index RaidNightPlanIndex?
---@param itemId integer
---@param quality integer
---@return boolean
function Recorder.isWorthRecording(index, itemId, quality)
  return isPlanned(index, itemId) or quality >= Recorder.MIN_QUALITY
end

-- True when the desk's finished roll for the item had `name` as its one winner.
---@param result RaidNightRollResult?
---@param name string
---@return boolean?
function Recorder.wonRoll(result, name)
  return result and #result.winners == 1 and Text.sameName(result.winners[1], name)
end

-- "held" when the plan holds the item for `name`, otherwise "looted".
---@param plan RaidNightPlan?
---@param index RaidNightPlanIndex?
---@param itemId integer
---@param name string
---@return RaidNightHow
function Recorder.howLooted(plan, index, itemId, name)
  if plan then
    ---@cast index -? -- PlanInUse sets and clears the plan and its index together
    local held = Plan.item(plan, index, itemId).heldFor
    if held and Text.sameName(Plan.fullName(held), name) then
      return "held"
    end
  end
  return "looted"
end
