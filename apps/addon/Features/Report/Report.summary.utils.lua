-- A few words about what the report holds, shown above the text a leader copies. Pure.
local _, ns = ...
---@class FeaturesReport
local Report = ns.module("Features.Report")

---@param pulls RaidNightReportPull[]
---@return integer
local function countKills(pulls)
  local kills = 0
  for i = 1, #pulls do
    if pulls[i].kill then
      kills = kills + 1
    end
  end
  return kills
end

---@param report RaidNightReport
---@return {people: integer, pulls: integer, kills: integer, loot: integer, checks: integer}
function Report.summary(report)
  return {
    people = #report.people,
    pulls = #report.pulls,
    kills = countKills(report.pulls),
    loot = #report.loot,
    checks = #report.checks,
  }
end
