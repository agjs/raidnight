-- The player and the raid group: the roster, moving players between groups, buffs and invites.
local context = require("mock.context")
local events = require("mock.events")

local group = {}

local function installPlayer()
  local state = context.state
  _G.UnitName = function(unit)
    if unit == "player" then
      return state.name
    end
    return nil
  end
  _G.IsInGroup = function()
    return #state.members > 0
  end
  _G.IsInRaid = function()
    return #state.members > 0 and state.raid
  end
  _G.UnitIsGroupLeader = function(unit)
    return unit == "player" and state.leader
  end
  _G.UnitIsGroupAssistant = function(unit)
    return unit == "player" and state.assistant
  end
  _G.IsInInstance = function()
    return state.instance, state.instance and "raid" or "none"
  end
  _G.InCombatLockdown = function()
    return state.combat == true
  end
end

local function installRoster()
  local state = context.state
  _G.GetNumGroupMembers = function()
    return #state.members
  end
  _G.GetRaidRosterInfo = function(index)
    local member = state.members[index]
    if not member then
      return nil
    end
    return member.name,
      member.rank or 0,
      member.group or 1,
      60,
      member.class,
      member.class,
      "Zone",
      member.online ~= false,
      member.dead == true,
      "NONE",
      false
  end
end

local function groupSize(number)
  local count = 0
  for _, member in ipairs(context.state.members) do
    if (member.group or 1) == number then
      count = count + 1
    end
  end
  return count
end

-- Moving players, as the game does it: refused silently when it cannot be done, answered by a roster update.
-- `state.deafGroups` makes the game ignore every request, as a client that throttles them would.
local function installMoves()
  local state, registry = context.state, context.registry
  _G.SetRaidSubgroup = function(index, number)
    registry.moved[#registry.moved + 1] = { "move", index, number }
    local member = state.members[index]
    if state.deafGroups or not member or number < 1 or number > 8 or groupSize(number) >= 5 then
      return
    end
    member.group = number
    events.fire("GROUP_ROSTER_UPDATE")
  end
  _G.SwapRaidSubgroup = function(indexA, indexB)
    registry.moved[#registry.moved + 1] = { "swap", indexA, indexB }
    local first, second = state.members[indexA], state.members[indexB]
    if state.deafGroups or not first or not second then
      return
    end
    first.group, second.group = second.group or 1, first.group or 1
    events.fire("GROUP_ROSTER_UPDATE")
  end
end

-- The game's class colours.
local CLASS_COLORS = {
  WARRIOR = { 0.78, 0.61, 0.43 },
  PALADIN = { 0.96, 0.55, 0.73 },
  HUNTER = { 0.67, 0.83, 0.45 },
  ROGUE = { 1.00, 0.96, 0.41 },
  PRIEST = { 1.00, 1.00, 1.00 },
  SHAMAN = { 0.00, 0.44, 0.87 },
  MAGE = { 0.25, 0.78, 0.92 },
  WARLOCK = { 0.53, 0.53, 0.93 },
  DRUID = { 1.00, 0.49, 0.04 },
}

local function installColors()
  _G.C_ClassColor = {
    GetClassColor = function(class)
      local color = CLASS_COLORS[class]
      return color and { r = color[1], g = color[2], b = color[3] } or nil
    end,
  }
  _G.RAID_CLASS_COLORS = nil
end

local function installUnits()
  local state, registry = context.state, context.registry
  _G.UnitExists = function()
    return false
  end
  _G.UnitClass = function()
    return "Warrior", "WARRIOR"
  end
  _G.UnitIsConnected = function()
    return true
  end
  _G.UnitIsDeadOrGhost = function()
    return false
  end
  _G.C_UnitAuras = {
    GetAuraDataByIndex = function(unit, index)
      local member = state.members[tonumber(unit:match("raid(%d+)")) or 0]
      local names = member and state.buffs[member.name] or {}
      return names[index] and { name = names[index] } or nil
    end,
  }
  _G.C_PartyInfo = {
    InviteUnit = function(name)
      table.insert(registry.invited, name)
    end,
  }
end

-- Death events, in a client that says whose they are (state.deathEvents). A GUID is "Player-<raid index>",
-- "Pet-<raid index>" or anything else for an enemy; state.tokens overrides the answer for a GUID, and a member's
-- `feign` is what the game says about feigning death.
local function installDeaths()
  local state = context.state
  _G.UnitTokenFromGUID, _G.UnitIsFeignDeath = nil, nil
  if not state.deathEvents then
    return
  end
  _G.UnitTokenFromGUID = function(guid)
    if state.tokens and state.tokens[guid] ~= nil then
      return state.tokens[guid]
    end
    local kind, index = guid:match("^(%a+)-(%d+)$")
    if kind == "Player" and state.members[tonumber(index)] then
      return "raid" .. index
    end
    return kind == "Pet" and "raidpet" .. index or nil
  end
  _G.UnitIsFeignDeath = function(unit)
    local member = state.members[tonumber(unit:match("^raid(%d+)$")) or 0]
    return member ~= nil and member.feign or false
  end
end

function group.install()
  installDeaths()
  installPlayer()
  installRoster()
  installMoves()
  installUnits()
  installColors()
end

return group
