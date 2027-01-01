-- The boss strategies the addon brings along: finding one, stepping through them, and the lines for the chat. Pure.
local _, ns = ...
---@class FeaturesBosses
---@field RAIDS RaidNightGuideRaid[] every raid with its bosses, in the order they are listed
---@field ROLES { [1]: "everyone"|RaidNightRole, [2]: string }[] in the order they are read and shared
local Bosses = ns.module("Features.Bosses")

---@param ... RaidNightBossGuide[]
---@return RaidNightBossGuide[]
local function together(...)
  local out = {}
  for _, list in ipairs({ ... }) do
    for i = 1, #list do
      out[#out + 1] = list[i]
    end
  end
  return out
end

Bosses.RAIDS = {
  { name = "The Barrow Deeps", bosses = Bosses.BARROW },
  { name = "Hyjal Summit", bosses = together(Bosses.HYJAL, Bosses.HYJAL_END) },
  { name = "Onyxia's Lair", bosses = Bosses.ONYXIA },
}

Bosses.ROLES = {
  { "everyone", "Everyone" },
  { "tank", "Tanks" },
  { "healer", "Healers" },
  { "melee", "Melee" },
  { "ranged", "Ranged" },
}

---@type RaidNightBossPlace[] every boss of every raid, one after the other
local places = {}
---@type table<string, integer> where a boss is in that list, by id and by name
local at = {}

for _, raid in ipairs(Bosses.RAIDS) do
  for number, boss in ipairs(raid.bosses) do
    places[#places + 1] = { boss = boss, raid = raid, number = number }
    at[boss.id], at[boss.name:lower()] = #places, #places
  end
end

-- The id of the boss with this name, or nil for one the addon has no strategy for.
---@param name string?
---@return string?
function Bosses.idOf(name)
  local number = name and at[name:lower()]
  return number and places[number].boss.id or nil
end

-- A boss with its raid. Without an id, or with an unknown one, the first boss of all.
---@param id string?
---@return RaidNightBossPlace
function Bosses.place(id)
  return places[id and at[id] or 1]
end

-- The id of the boss `by` places further on, across raids, or nil past either end.
---@param id string
---@param by integer
---@return string?
function Bosses.step(id, by)
  local place = places[(at[id] or 1) + by]
  return place and place.boss.id or nil
end

-- The strategy as chat lines, one for everyone and one for each role. The first starts with the boss's name.
---@param id string
---@return string[]
function Bosses.chatLines(id)
  local boss = Bosses.place(id).boss
  local lines = {}
  for index, role in ipairs(Bosses.ROLES) do
    lines[index] = (index == 1 and boss.name or role[2]) .. ": " .. table.concat(boss[role[1]], ". ") .. "."
  end
  return lines
end
