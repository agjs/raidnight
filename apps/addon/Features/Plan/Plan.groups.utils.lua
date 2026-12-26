-- The in-game groups of a boss: read from a plan, and looked up per player. Pure.
local _, ns = ...
---@class FeaturesPlanGroups
local Groups = ns.module("Features.Plan.Groups")
---@class FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesPlanCheck
local Check = ns.module("Features.Plan.Check")

-- Marks every member as seated; false when one of them already sits in another group.
---@param members integer[]
---@param seated table<integer, true>
---@return boolean
local function seat(members, seated)
  for i = 1, #members do
    if seated[members[i]] then
      return false
    end
    seated[members[i]] = true
  end
  return true
end

-- The in-game groups of one boss: up to eight lists of player numbers, five at most in each, nobody twice.
-- Groups are an extra: a list that breaks a rule is dropped whole, and the rest of the plan is still used.
---@param list any
---@param count integer
---@return integer[][]?
function Groups.read(list, count)
  if type(list) ~= "table" or #list == 0 or #list > Plan.MAX_GROUPS then
    return nil
  end
  local out, seated = {}, {}
  for i = 1, #list do
    local members = Check.playerNumbers(list[i], count)
    if not members or #members > Plan.GROUP_SIZE or not seat(members, seated) then
      return nil
    end
    out[i] = members
  end
  return out
end

-- The group each player sits in for one boss: { [player number] = group number }, or nil when the plan has no
-- groups for it.
---@param plan RaidNightPlan
---@param bossNumber integer
---@return table<integer, integer>?
function Plan.groups(plan, bossNumber)
  local boss = plan.bosses[bossNumber]
  if not boss or not boss.g then
    return nil
  end
  local out = {}
  for i = 1, #boss.g do
    for j = 1, #boss.g[i] do
      out[boss.g[i][j]] = i
    end
  end
  return out
end
