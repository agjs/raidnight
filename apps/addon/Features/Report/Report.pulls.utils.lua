-- The report's boss pulls. Pure.
local _, ns = ...
---@class FeaturesReportPulls
local Pulls = ns.module("Features.Report.Pulls")
---@type FeaturesReportNumbers
local Numbers = ns.module("Features.Report.Numbers")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

-- the meter totals a pull can carry
---@type RaidNightMeterKind[]
local KINDS = { "dmg", "heal", "taken" }

-- The plan's position of the boss a pull was on, or nil.
---@param plan RaidNightPlan?
---@param index RaidNightPlanIndex?
---@param name string
---@return integer?
local function bossPosition(plan, index, name)
  if not plan or not index then
    return nil
  end
  local bossNumber = Plan.bossNumber(index, name)
  return bossNumber and plan.bosses[bossNumber].p
end

---@param pull RaidNightPull
---@param numberOf table<string, integer>
---@param position integer?
---@return RaidNightReportPull
local function buildPull(pull, numberOf, position)
  local entry = {
    e = pull.e,
    n = pull.name,
    p = position,
    t = pull.t,
    d = pull.d,
    kill = pull.kill == true,
    ["in"] = Numbers.list(pull.present, numberOf),
    dead = Numbers.list(pull.dead, numberOf),
  }
  for _, kind in ipairs(KINDS) do
    if pull[kind] then
      entry[kind] = Numbers.amounts(pull[kind], numberOf)
    end
  end
  -- deaths only where they were counted: an empty list says nobody died, no list says nobody knows
  if type(pull.died) == "table" then
    entry.died = Numbers.amounts(pull.died, numberOf)
  end
  return entry
end

-- Pulls.build(session, numberOf, plan or nil, index or nil) -> the pulls, and { [encounter id] = boss position }.
-- A fight still open when the report is made (a reload mid-fight) is left out.
---@param session RaidNightSession
---@param numberOf table<string, integer>
---@param plan RaidNightPlan?
---@param index RaidNightPlanIndex?
---@return RaidNightReportPull[] pulls
---@return table<integer, integer> bossOfEncounter
function Pulls.build(session, numberOf, plan, index)
  local pulls, bossOfEncounter = {}, {}
  for i = 1, #session.pulls do
    local pull = session.pulls[i]
    if pull.d then
      local position = bossPosition(plan, index, pull.name)
      if position then
        bossOfEncounter[pull.e] = position
      end
      pulls[#pulls + 1] = buildPull(pull, numberOf, position)
    end
  end
  return pulls, bossOfEncounter
end
