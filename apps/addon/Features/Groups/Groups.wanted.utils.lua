-- Groups, planning: which group each raid member belongs in for one boss. Pure.
---@alias RaidNightWanted table<integer, integer> raid index to group

local _, ns = ...
---@class FeaturesGroups
local Groups = ns.module("Features.Groups")
---@class FeaturesGroupsWanted
local Wanted = ns.module("Features.Groups.wanted")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

-- Whether this member has a group they belong in and is not in it.
---@param wanted RaidNightWanted
---@param member RaidNightMember
---@return boolean
function Wanted.isWrong(wanted, member)
  local group = wanted[member.index]
  return group ~= nil and group ~= member.group
end

---@param taken integer[]
---@param group integer?
---@return boolean
local function hasRoom(taken, group)
  return group ~= nil and taken[group] ~= nil and taken[group] < Groups.SIZE
end

---@param taken integer[]
---@return integer?
local function lastWithRoom(taken)
  for group = Plan.MAX_GROUPS, 1, -1 do
    if taken[group] < Groups.SIZE then
      return group
    end
  end
  return nil
end

---@param wanted RaidNightWanted
---@param taken integer[]
---@param member RaidNightMember
---@param group integer
local function place(wanted, taken, member, group)
  wanted[member.index] = group
  taken[group] = taken[group] + 1
end

-- Seats the members the plan names in their groups. Returns everyone else.
---@param wanted RaidNightWanted
---@param taken integer[]
---@param seats table<integer, integer>
---@param index RaidNightPlanIndex
---@param members RaidNightMember[]
---@return RaidNightMember[] spare
local function seatPlanned(wanted, taken, seats, index, members)
  local spare = {}
  for i = 1, #members do
    local member = members[i]
    local number = Plan.find(index, member.name)
    local group = number and seats[number]
    if group and taken[group] < Groups.SIZE then
      place(wanted, taken, member, group)
    else
      spare[#spare + 1] = member
    end
  end
  return spare
end

-- Which group every raid member belongs in for one boss.
--   members: { { name, group = 1..8, index = raid index }, ... }
-- Returns { [raid index] = group }, or nil when the plan has no groups for this boss.
-- A member the plan seats goes to that group. Anyone else stays where they are while their group has room,
-- and otherwise moves to the last group that has: sitting players never take a planned seat.
---@param plan RaidNightPlan
---@param index RaidNightPlanIndex
---@param bossNumber integer
---@param members RaidNightMember[]
---@return RaidNightWanted?
function Groups.wanted(plan, index, bossNumber, members)
  local seats = Plan.groups(plan, bossNumber)
  if not seats then
    return nil
  end
  local wanted, taken = {}, {}
  for group = 1, Plan.MAX_GROUPS do
    taken[group] = 0
  end
  local spare = seatPlanned(wanted, taken, seats, index, members)
  for i = 1, #spare do
    local member = spare[i]
    local group = hasRoom(taken, member.group) and member.group or lastWithRoom(taken)
    if group then
      place(wanted, taken, member, group)
    end
  end
  return wanted
end

-- How many members are not in the group they belong in.
---@param wanted RaidNightWanted
---@param members RaidNightMember[]
---@return integer
function Groups.misplaced(wanted, members)
  local count = 0
  for i = 1, #members do
    if Wanted.isWrong(wanted, members[i]) then
      count = count + 1
    end
  end
  return count
end
