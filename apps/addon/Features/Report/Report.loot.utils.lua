-- The report's loot. Pure.
local _, ns = ...
---@class FeaturesReportLoot
local Loot = ns.module("Features.Report.Loot")

---@param rolls RaidNightRollRow[]?
---@param numberOf table<string, integer>
---@return number[][]?
local function buildRolls(rolls, numberOf)
  if not rolls then
    return nil
  end
  local out = {}
  for i = 1, #rolls do
    local number = numberOf[rolls[i][1]]
    if number then
      out[#out + 1] = { number, rolls[i][2] }
    end
  end
  return out
end

-- An award to someone who is not among the people is left out.
---@param session RaidNightSession
---@param numberOf table<string, integer>
---@param bossOfEncounter table<integer, integer>
---@return RaidNightReportLoot[]
function Loot.build(session, numberOf, bossOfEncounter)
  local loot = {}
  for i = 1, #session.loot do
    local record = session.loot[i]
    local to = numberOf[record.to]
    if to then
      loot[#loot + 1] = {
        i = record.i,
        n = record.name,
        t = record.t,
        to = to,
        how = record.how,
        e = record.e,
        p = record.e and bossOfEncounter[record.e] or nil,
        rolls = buildRolls(record.rolls, numberOf),
      }
    end
  end
  return loot
end
