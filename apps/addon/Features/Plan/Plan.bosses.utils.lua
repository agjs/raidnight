-- Reads the bosses of a plan and who plays each of them. Pure.
local _, ns = ...
---@class FeaturesPlanBosses
local Bosses = ns.module("Features.Plan.Bosses")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesPlanCheck
local Check = ns.module("Features.Plan.Check")
---@type FeaturesPlanGroups
local Groups = ns.module("Features.Plan.Groups")

---@type integer
local MAX_ALIASES = 8

-- The other names a boss goes by. One that cannot be read is skipped.
---@param raw any
---@return string[]
local function readAliases(raw)
  local aliases = {}
  if type(raw) ~= "table" then
    return aliases
  end
  for i = 1, math.min(#raw, MAX_ALIASES) do
    if Check.text(raw[i], 80) then
      aliases[#aliases + 1] = raw[i]
    end
  end
  return aliases
end

---@param raw any
---@param position integer
---@param playerCount integer
---@return RaidNightPlanBoss?
local function readBoss(raw, position, playerCount)
  local playing = type(raw) == "table" and Check.playerNumbers(raw["in"], playerCount)
  if not playing or not Check.text(raw.n, 80) then
    return nil
  end
  return {
    p = Check.isInteger(raw.p) and raw.p or position,
    n = raw.n,
    a = readAliases(raw.a),
    ["in"] = playing,
    g = Groups.read(raw.g, playerCount),
  }
end

-- Bosses.read(raw, playerCount) -> the bosses (none when the plan lists none), or nil and a sentence.
---@param raw any
---@param playerCount integer
---@return RaidNightPlanBoss[]?, string?
function Bosses.read(raw, playerCount)
  local list = type(raw) == "table" and raw or {}
  if #list > Plan.MAX_BOSSES then
    return nil, "The plan has too many bosses."
  end
  local bosses = {}
  for i = 1, #list do
    local boss = readBoss(list[i], i, playerCount)
    if not boss then
      return nil, "Boss " .. i .. " in the plan cannot be read."
    end
    bosses[i] = boss
  end
  return bosses
end
