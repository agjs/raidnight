-- The people in the group, and the buffs they carry. members() runs on roster events: it builds one table per
-- member and nothing else.
local _, ns = ...
---@class RaidNightMember
---@field name string
---@field class string?
---@field online boolean
---@field dead boolean
---@field rank integer 0 member, 1 assistant, 2 leader
---@field unit string
---@field group integer? only in a raid
---@field index integer? only in a raid

---@class ServicesApi
local Api = ns.module("Services.Api")
local call, plain = Api.call, Api.plain

---@type string[]
local PARTY_UNITS = { "player", "party1", "party2", "party3", "party4" }

---@param index integer
---@return RaidNightMember?
local function raidMember(index)
  local name, rank, subgroup, _, _, classToken, _, online, dead = call(GetRaidRosterInfo, index)
  name = plain(name)
  if not name then
    return nil
  end
  return {
    name = name,
    class = plain(classToken),
    online = plain(online) ~= false,
    dead = plain(dead) == true,
    rank = plain(rank) or 0,
    unit = "raid" .. index,
    group = tonumber(plain(subgroup)),
    index = index,
  }
end

---@param unit string
---@return RaidNightMember?
local function partyMember(unit)
  if not call(UnitExists, unit) then
    return nil
  end
  local name = plain(call(UnitName, unit))
  if not name then
    return nil
  end
  local _, classToken = call(UnitClass, unit)
  return {
    name = name,
    class = plain(classToken),
    online = plain(call(UnitIsConnected, unit)) ~= false,
    dead = plain(call(UnitIsDeadOrGhost, unit)) == true,
    rank = call(UnitIsGroupLeader, unit) == true and 2 or 0,
    unit = unit,
  }
end

---@param members RaidNightMember[]
local function addRaidMembers(members)
  local count = call(GetNumGroupMembers) or 0
  for i = 1, math.min(count, Api.MAX_RAID) do
    members[#members + 1] = raidMember(i)
  end
end

---@param members RaidNightMember[]
local function addPartyMembers(members)
  for i = 1, #PARTY_UNITS do
    members[#members + 1] = partyMember(PARTY_UNITS[i])
  end
end

-- Everyone in the group: { { name, class = "WARRIOR", online, dead, rank = 0 member / 1 assistant / 2 leader, unit,
-- group = 1..8 and index = raid index (both only in a raid) }, ... }.
-- Returns an empty list when not in a group. A member whose name is hidden right now is left out.
---@return RaidNightMember[]
function Api.members()
  local members = {}
  if Api.inRaid() then
    addRaidMembers(members)
  elseif Api.inGroup() then
    addPartyMembers(members)
  end
  return members
end

-- The names of a unit's helpful buffs. Empty while the game hides them.
---@param unit string
---@return string[]
function Api.buffNames(unit)
  local names = {}
  local auras = C_UnitAuras
  if not (auras and auras.GetAuraDataByIndex) then
    return names
  end
  for i = 1, Api.MAX_AURAS do
    local aura = call(auras.GetAuraDataByIndex, unit, i, "HELPFUL")
    if not aura then
      break
    end
    local name = plain(aura.name)
    if name then
      names[#names + 1] = name
    end
  end
  return names
end
