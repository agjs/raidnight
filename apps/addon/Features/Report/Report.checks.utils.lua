-- The report's ready checks. Pure.
local _, ns = ...
---@class FeaturesReportChecks
local Checks = ns.module("Features.Report.Checks")

---@param rows RaidNightCheckRow[]
---@param numberOf table<string, integer>
---@return number[][]
local function buildRows(rows, numberOf)
  local out = {}
  for i = 1, #rows do
    local row = rows[i]
    local number = numberOf[row[1]]
    if number then
      out[#out + 1] = { number, row.flask and 1 or 0, row.food and 1 or 0 }
    end
  end
  return out
end

---@param session RaidNightSession
---@param numberOf table<string, integer>
---@return {t: number, rows: number[][]}[]
function Checks.build(session, numberOf)
  local checks = {}
  for i = 1, #session.checks do
    local check = session.checks[i]
    checks[#checks + 1] = { t = check.t, rows = buildRows(check.rows, numberOf) }
  end
  return checks
end
