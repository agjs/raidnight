-- The lookups built once per plan, so nothing searches lists while you play. Pure.
local _, ns = ...
---@class FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type CoreText
local Text = ns.module("Core.Text")

---@param index RaidNightPlanIndex
---@param players RaidNightPlanPlayer[]
local function indexPlayers(index, players)
  local firstCount = {}
  for i = 1, #players do
    local player = players[i]
    index.byFull[Text.fold(Plan.fullName(player))] = i
    local first = Text.fold(player.n)
    firstCount[first] = (firstCount[first] or 0) + 1
    index.byFirst[first] = i
  end
  -- a first name shared by two players in the plan identifies neither
  for first, count in pairs(firstCount) do
    if count > 1 then
      index.byFirst[first] = nil
    end
  end
end

---@param list table[]
---@return table<integer, table>
local function byItem(list)
  local out = {}
  for i = 1, #list do
    out[list[i].i] = list[i]
  end
  return out
end

---@param bosses RaidNightPlanBoss[]
---@return table<string, integer>
local function byBossName(bosses)
  local out = {}
  for i = 1, #bosses do
    local boss = bosses[i]
    out[Text.fold(boss.n)] = i
    for j = 1, #boss.a do
      out[Text.fold(boss.a[j])] = i
    end
  end
  return out
end

-- Plan.index(plan) -> the lookups for one plan.
---@param plan RaidNightPlan
---@return RaidNightPlanIndex
function Plan.index(plan)
  local index = {
    byFull = {},
    byFirst = {},
    reserves = byItem(plan.reserves),
    holds = byItem(plan.holds),
    sales = byItem(plan.sales),
    bossByName = byBossName(plan.bosses),
  }
  indexPlayers(index, plan.players)
  return index
end
