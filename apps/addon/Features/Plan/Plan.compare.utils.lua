-- Who should be here: one boss's line-up against the raid group, and against another boss's line-up. Pure.
local _, ns = ...
---@class FeaturesPlan
local Plan = ns.module("Features.Plan")

---@param numbers integer[]
---@return table<integer, true>
local function numberSet(numbers)
  local set = {}
  for i = 1, #numbers do
    set[numbers[i]] = true
  end
  return set
end

-- The players with these numbers who are not in `set`, in the order of the numbers.
---@param plan RaidNightPlan
---@param numbers integer[]
---@param set table<integer, true>
---@return RaidNightPlanPlayer[]
local function playersNotIn(plan, numbers, set)
  local out = {}
  for i = 1, #numbers do
    if not set[numbers[i]] then
      out[#out + 1] = plan.players[numbers[i]]
    end
  end
  return out
end

-- Goes through the group: who is here, who is not in the plan, and (given a boss's line-up) who sits it out.
---@param plan RaidNightPlan
---@param index RaidNightPlanIndex
---@param members RaidNightMember[]
---@param playing table<integer, true>?
---@return table<integer, true> here
---@return RaidNightPlanPlayer[] sitting
---@return string[] unknown
local function sortMembers(plan, index, members, playing)
  local here, sitting, unknown = {}, {}, {}
  for i = 1, #members do
    local member = members[i]
    local number = Plan.find(index, member.name)
    if not number then
      unknown[#unknown + 1] = member.name
    elseif member.online ~= false then
      here[number] = true
      if playing and not playing[number] then
        sitting[#sitting + 1] = plan.players[number]
      end
    end
  end
  return here, sitting, unknown
end

-- Compares one boss's line-up with the people in the raid group.
--   members: { { name = "Brakk Stonehollow", online = true }, ... }
-- Returns { missing = players who play this boss but are not in the group or are offline,
--           sitting = players in the group who sit this boss out,
--           unknown = names in the group that are not in the plan }.
---@param plan RaidNightPlan
---@param index RaidNightPlanIndex
---@param bossNumber integer?
---@param members RaidNightMember[]
---@return {missing: RaidNightPlanPlayer[], sitting: RaidNightPlanPlayer[], unknown: string[]}
function Plan.compare(plan, index, bossNumber, members)
  local boss = plan.bosses[bossNumber]
  local playing = boss and numberSet(boss["in"])
  local here, sitting, unknown = sortMembers(plan, index, members, playing)
  local missing = boss and playersNotIn(plan, boss["in"], here) or {}
  return { missing = missing, sitting = sitting, unknown = unknown }
end

-- Who leaves and who joins between two bosses: { out = players, ["in"] = players }.
---@param plan RaidNightPlan
---@param fromBoss integer
---@param toBoss integer
---@return {out: RaidNightPlanPlayer[], in: RaidNightPlanPlayer[]}
function Plan.changes(plan, fromBoss, toBoss)
  local from, to = plan.bosses[fromBoss], plan.bosses[toBoss]
  if not from or not to then
    return { out = {}, ["in"] = {} }
  end
  return {
    out = playersNotIn(plan, from["in"], numberSet(to["in"])),
    ["in"] = playersNotIn(plan, to["in"], numberSet(from["in"])),
  }
end

-- Splits players into those still to invite and those the leader skipped, each in the order given.
--   skipped: a set of full names, or nil when nobody is skipped
---@param players RaidNightPlanPlayer[]
---@param skipped table<string, true>?
---@return RaidNightPlanPlayer[] wanted
---@return RaidNightPlanPlayer[] left
function Plan.withoutSkipped(players, skipped)
  local wanted, left = {}, {}
  for i = 1, #players do
    local list = skipped and skipped[Plan.fullName(players[i])] and left or wanted
    list[#list + 1] = players[i]
  end
  return wanted, left
end
