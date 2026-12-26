-- The group: what kind it is, what you may do in it, and the requests that change it.
local _, ns = ...
---@alias RaidNightGroupChannel "RAID"|"PARTY"

---@class ServicesApi
local Api = ns.module("Services.Api")
local call = Api.call

---@return boolean
function Api.inGroup()
  return call(IsInGroup) == true
end

---@return boolean
function Api.inRaid()
  return call(IsInRaid) == true
end

-- The chat channel that reaches the whole group.
---@return RaidNightGroupChannel
function Api.groupChannel()
  return Api.inRaid() and "RAID" or "PARTY"
end

---@return boolean
function Api.isLeader()
  return call(UnitIsGroupLeader, "player") == true
end

-- Leader or assistant: the people who may run rolls and send the plan.
---@return boolean
function Api.canLead()
  return Api.isLeader() or call(UnitIsGroupAssistant, "player") == true
end

-- True inside a raid instance.
---@return boolean
function Api.inRaidInstance()
  local inInstance, kind = call(IsInInstance)
  return inInstance == true and kind == "raid"
end

-- True while the player is in a fight: the game moves nobody between groups then.
---@return boolean
function Api.inCombat()
  return call(InCombatLockdown) == true
end

-- Asks the game to move one raid member to a group that has room. The answer comes as a roster update.
---@param index integer
---@param group integer
function Api.moveToGroup(index, group)
  call(SetRaidSubgroup, index, group)
end

-- Asks the game to swap two raid members between their groups.
---@param indexA integer
---@param indexB integer
function Api.swapGroups(indexA, indexB)
  call(SwapRaidSubgroup, indexA, indexB)
end

-- Asks the game to invite a player. Returns true when the game took the request; whether the player then
-- gets an invitation is the game's to say, in its own chat line.
---@param name string
---@return boolean
function Api.invite(name)
  local party = C_PartyInfo
  if party and party.InviteUnit then
    return (pcall(party.InviteUnit, name))
  end
  return false
end
