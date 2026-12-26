-- Puts the parts of a report together. Pure.
local _, ns = ...
---@class FeaturesReport
local Report = ns.module("Features.Report")
---@type FeaturesReportPeople
local People = ns.module("Features.Report.People")
---@type FeaturesReportPulls
local Pulls = ns.module("Features.Report.Pulls")
---@type FeaturesReportChecks
local Checks = ns.module("Features.Report.Checks")
---@type FeaturesReportLoot
local Loot = ns.module("Features.Report.Loot")

-- Report.build(session, plan or nil, planIndex or nil, addonVersion) -> table ready for Codec.pack
---@param session RaidNightSession
---@param plan RaidNightPlan?
---@param index RaidNightPlanIndex?
---@param addonVersion string
---@return RaidNightReport
function Report.build(session, plan, index, addonVersion)
  local people, numberOf = People.build(session, plan, index)
  local pulls, bossOfEncounter = Pulls.build(session, numberOf, plan, index)
  return {
    v = Report.VERSION,
    kind = "report",
    raid = session.raid,
    addon = addonVersion,
    start = session.start,
    ["end"] = session.last,
    people = people,
    pulls = pulls,
    checks = Checks.build(session, numberOf),
    loot = Loot.build(session, numberOf, bossOfEncounter),
  }
end
