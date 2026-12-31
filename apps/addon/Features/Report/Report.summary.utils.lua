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

-- Every death of the pulls that counted them, or nil when none did.
---@param pulls RaidNightReportPull[]
---@return integer?
local function countDeaths(pulls)
  local deaths, counted = 0, false
  for i = 1, #pulls do
    for _, row in ipairs(pulls[i].died or {}) do
      deaths = deaths + row[2]
    end
    counted = counted or pulls[i].died ~= nil
  end
  return counted and deaths or nil
end

---@param report RaidNightReport
---@return {people: integer, pulls: integer, kills: integer, loot: integer, checks: integer, deaths: integer?}
function Report.summary(report)
  return {
    deaths = countDeaths(report.pulls),
    people = #report.people,
    pulls = #report.pulls,
    kills = countKills(report.pulls),
    loot = #report.loot,
    checks = #report.checks,
  }
end
