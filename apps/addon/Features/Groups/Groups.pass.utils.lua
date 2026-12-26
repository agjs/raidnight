-- Groups, planning: one round of moves and swaps towards the wanted groups. Pure.
---@class RaidNightGroupChange
---@field kind "swap"|"move"
---@field a integer?
---@field b integer?
---@field index integer?
---@field group integer?

---@class RaidNightGroupRound
---@field wanted RaidNightWanted
---@field members RaidNightMember[]
---@field size integer[]
---@field used table<integer, true>
---@field changes RaidNightGroupChange[]

local _, ns = ...
---@class FeaturesGroups
local Groups = ns.module("Features.Groups")
---@type FeaturesGroupsWanted
local Wanted = ns.module("Features.Groups.wanted")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

---@param members RaidNightMember[]
---@return integer[]
local function countSizes(members)
  local size = {}
  for group = 1, Plan.MAX_GROUPS do
    size[group] = 0
  end
  for i = 1, #members do
    local group = members[i].group
    if group and size[group] then
      size[group] = size[group] + 1
    end
  end
  return size
end

-- someone in `group` who should not be there and is free this round; best is one who wants `from`
---@param round RaidNightGroupRound
---@param group integer
---@param from integer
---@return RaidNightMember?
local function partner(round, group, from)
  local found
  for i = 1, #round.members do
    local other = round.members[i]
    if other.group == group and not round.used[other.index] and Wanted.isWrong(round.wanted, other) then
      if round.wanted[other.index] == from then
        return other
      end
      found = found or other
    end
  end
  return found
end

-- Puts one misplaced member right, by a swap or else a move, when this round still allows it.
---@param round RaidNightGroupRound
---@param member RaidNightMember
local function change(round, member)
  local target = round.wanted[member.index]
  local other = partner(round, target, member.group)
  if other then
    round.used[member.index], round.used[other.index] = true, true
    round.changes[#round.changes + 1] = { kind = "swap", a = member.index, b = other.index }
  elseif round.size[target] < Groups.SIZE then
    round.used[member.index] = true
    round.size[target] = round.size[target] + 1
    round.size[member.group] = round.size[member.group] - 1
    round.changes[#round.changes + 1] = { kind = "move", index = member.index, group = target }
  end
end

-- One round of changes: { { kind = "swap", a = index, b = index } | { kind = "move", index, group }, ... }.
-- Every member is part of at most one change in a round, so no change depends on another having arrived.
-- A swap always puts at least one member right and never moves a member who already is, so rounds run out.
---@param wanted RaidNightWanted
---@param members RaidNightMember[]
---@return RaidNightGroupChange[]
function Groups.pass(wanted, members)
  local round = { wanted = wanted, members = members, size = countSizes(members), used = {}, changes = {} }
  for i = 1, #members do
    local member = members[i]
    if Wanted.isWrong(wanted, member) and not round.used[member.index] and round.size[member.group] then
      change(round, member)
    end
  end
  return round.changes
end
