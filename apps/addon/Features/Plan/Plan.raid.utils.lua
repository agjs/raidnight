-- Reads which raid a plan is for. Pure.
local _, ns = ...
---@class FeaturesPlanRaid
local Raid = ns.module("Features.Plan.Raid")
---@type FeaturesPlanCheck
local Check = ns.module("Features.Plan.Check")

-- Raid.read(raw) -> the raid, or nil and a sentence a player can read.
---@param raw any
---@return RaidNightPlanRaid?, string?
function Raid.read(raw)
  if type(raw) ~= "table" or not Check.text(raw.id) or not Check.text(raw.name, 120) then
    return nil, "The plan does not say which raid it is for."
  end
  return {
    id = raw.id,
    name = raw.name,
    key = Check.text(raw.key),
    at = Check.isInteger(raw.at) and raw.at or nil,
    size = Check.isInteger(raw.size) and raw.size or nil,
    community = Check.text(raw.community, 120),
  }
end
