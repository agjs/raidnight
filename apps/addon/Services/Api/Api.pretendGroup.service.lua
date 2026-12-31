-- The pretend world's group and chat: who is in the raid, moving them, inviting, and what would have been said.
local _, ns = ...
---@type ServicesApiPretend
local Pretend = ns.module("Services.Api.Pretend")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreText
local Text = ns.module("Core.Text")

local answers, note = Pretend.answers, Text.sayAsTest

---@type integer
local GROUP_SIZE = 5
---@type integer
local MAX_GROUPS = 8

---@return RaidNightPretendWorld
local function world()
  return Pretend.world --[[@as RaidNightPretendWorld]]
end

---@return boolean
local function yes()
  return true
end

answers.inRaid, answers.isLeader, answers.canLead, answers.inRaidInstance = yes, yes, yes, yes

---@return boolean
function answers.inGroup()
  return #world().members > 0
end

---@return boolean
function answers.inCombat()
  return false
end

---@return number
function answers.now()
  return Pretend.real.now() + world().ahead
end

---@return RaidNightMember[]
function answers.members()
  local members = {}
  for index, member in ipairs(world().members) do
    members[index] = {
      name = member.name,
      class = member.class,
      online = true,
      dead = member.dead == true,
      rank = member.rank,
      unit = "raid" .. index,
      group = member.group,
      index = index,
    }
  end
  return members
end

---@param unit string
---@return string[]
function answers.buffNames(unit)
  local member = world().members[tonumber(unit:match("^raid(%d+)$")) or 0]
  return member and world().buffs[member.name] or {}
end

---@param group integer
---@return integer
local function sizeOf(group)
  local count = 0
  for _, member in ipairs(world().members) do
    if member.group == group then
      count = count + 1
    end
  end
  return count
end

-- As the game does it: a move that cannot be done is refused without a word, and one that is done is answered
-- by a roster update.
---@param index integer
---@param group integer
function answers.moveToGroup(index, group)
  local member = world().members[index]
  world().held.moves = world().held.moves + 1
  if not member or group < 1 or group > MAX_GROUPS or sizeOf(group) >= GROUP_SIZE then
    return
  end
  member.group = group
  note(member.name .. " moves to group " .. group .. ".")
  Events.pretend("GROUP_ROSTER_UPDATE")
end

---@param indexA integer
---@param indexB integer
function answers.swapGroups(indexA, indexB)
  local first, second = world().members[indexA], world().members[indexB]
  world().held.moves = world().held.moves + 1
  if not first or not second then
    return
  end
  first.group, second.group = second.group, first.group
  note(first.name .. " and " .. second.name .. " swap groups.")
  Events.pretend("GROUP_ROSTER_UPDATE")
end

---@param name string
---@return boolean
function answers.invite(name)
  world().held.invites = world().held.invites + 1
  note("Invite held back: " .. name .. ".")
  return true
end

-- The lines the raid would have read, cut as the game's chat needs them, in the player's own chat.
---@param text string
---@return boolean
function answers.sayToGroup(text)
  local lines = Text.chatLines(text, 255, 3)
  for i = 1, #lines do
    world().held.chat = world().held.chat + 1
    note("Raid chat: " .. lines[i])
  end
  return #lines > 0
end

-- A raid warning is held back like any other line.
---@param text string
---@return boolean
function answers.warnGroup(text)
  return answers.sayToGroup(text)
end

-- A roll of the player's own: the raid of a test rolls by itself.
---@return boolean
function answers.roll()
  note("Your own /roll is held back: the pretend raid rolls by itself.")
  return true
end

---@return boolean
function answers.sendToGroup()
  world().held.addon = world().held.addon + 1
  return true
end
