-- The pretend world's loot window, master loot and damage meter.
local _, ns = ...
---@class ServicesApi
local Api = ns.module("Services.Api")
---@type ServicesApiPretend
local Pretend = ns.module("Services.Api.Pretend")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreText
local Text = ns.module("Core.Text")

local answers, note = Pretend.answers, Text.sayAsTest

---@return RaidNightPretendWorld
local function world()
  return Pretend.world --[[@as RaidNightPretendWorld]]
end

---@return RaidNightLootSlot[]
function answers.lootSlots()
  local slots = {}
  for index, slot in ipairs(world().loot) do
    slots[index] = { slot = slot.slot, link = slot.link, quality = slot.quality }
  end
  return slots
end

-- The player is the pretend raid's master looter while its loot window holds something.
---@return boolean
function answers.canGiveLoot()
  return #world().loot > 0
end

---@param slot integer
---@return integer?
local function placeOf(slot)
  for place, entry in ipairs(world().loot) do
    if entry.slot == slot then
      return place
    end
  end
  return nil
end

-- Which pretend corpse the open loot is from.
---@return string?
function answers.lootSource()
  return #world().loot > 0 and world().corpse or nil
end

-- The one member of the pretend raid the test picks out. Like the game, nobody when it fits two.
---@param matches fun(candidateName: string): any
---@return RaidNightPretendMember?
local function candidate(matches)
  local found
  for _, member in ipairs(world().members) do
    if matches(member.name) then
      if found then
        return nil
      end
      found = member
    end
  end
  return found
end

-- Takes the item out of the pretend loot window, and tells the addon what the game would have said: the loot line
-- in chat, the emptied slot, and the loot window closing once nothing is left in it.
---@param place integer
---@param slot integer
---@param name string
local function handOver(place, slot, name)
  local link = table.remove(world().loot, place).link
  world().held.given = world().held.given + 1
  note(name .. " gets " .. link .. ".")
  Events.pretend("CHAT_MSG_LOOT", Text.fillFormat(Api.chatFormats().loot[2], name, link))
  Events.pretend("LOOT_SLOT_CLEARED", slot)
  if #world().loot == 0 then
    Events.pretend("LOOT_CLOSED")
  end
end

-- Every member of the pretend raid stands near enough to be given loot.
---@param slot integer
---@param matches fun(candidateName: string): boolean
---@return boolean
function answers.isLootCandidate(slot, matches)
  return placeOf(slot) ~= nil and candidate(matches) ~= nil
end

-- As the game: true once it was asked to hand the item over. With `refuse` set, the game takes the request and the
-- item stays where it is, as when the player's bags are full.
---@param slot integer
---@param matches fun(candidateName: string): any
---@return boolean
function answers.giveLoot(slot, matches)
  local place, member = placeOf(slot), candidate(matches)
  if not place or not member then
    return false
  end
  if world().refuse then
    world().refuse = false
    note(member.name .. "'s bags are full: " .. world().loot[place].link .. " stays in the loot.")
    return true
  end
  handOver(place, slot, member.name)
  return true
end

---@return boolean
function answers.meterAvailable()
  return true
end

---@return RaidNightFight[]
function answers.meterSessions()
  local fights = {}
  for id, fight in ipairs(world().fights) do
    fights[id] = { id = id, name = fight.name, seconds = fight.seconds }
  end
  return fights
end

---@param sessionId integer
---@param kind RaidNightMeterKind
---@return [string, number][]?
function answers.meterTotals(sessionId, kind)
  local fight = world().fights[sessionId]
  return fight and fight.totals[kind] or nil
end

-- The pretend meter counts deaths, so no death event is waited for.
---@param sessionId integer
---@return [string, number][]?
function answers.meterDeaths(sessionId)
  local fight = world().fights[sessionId]
  return fight and fight.died or nil
end

---@return boolean
function answers.countsDeathEvents()
  return false
end
