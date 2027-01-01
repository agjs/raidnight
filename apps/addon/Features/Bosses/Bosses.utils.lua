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

-- What the fight is about, and where raids fail at it.
---@param id string
---@return string about
---@return string fails
function Bosses.story(id)
  local story = Bosses.ABOUT_BARROW[id] or Bosses.ABOUT_HYJAL[id]
  return table.concat(story.about, " "), table.concat(story.fails, " ")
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

-- The first of a spell's words in `text` from `from` on, as a whole word.
---@param text string
---@param word string
---@param from integer
---@return integer? first
---@return integer? last
local function findWord(text, word, from)
  local first, last = text:find(word, from, true)
  while first do
    if not (text:sub(first - 1, first - 1):find("%a") or text:sub(last + 1, last + 1):find("%a")) then
      return first, last
    end
    first, last = text:find(word, first + 1, true)
  end
  return nil
end

-- The next ability in `text` from `from` on. Of two that start at one place, the one with more words counts.
---@param spells RaidNightBossSpell[]
---@param text string
---@param from integer
---@return integer? first
---@return integer? last
---@return RaidNightBossSpell? spell
local function nextSpell(spells, text, from)
  local first, last, found
  local function try(spell, word)
    local starts, ends = findWord(text, word, from)
    if starts and (not first or starts < first or (starts == first and ends > last)) then
      first, last, found = starts, ends, spell
    end
  end
  for _, spell in ipairs(spells) do
    try(spell, spell.name)
    for _, word in ipairs(spell.words or {}) do
      try(spell, word)
    end
  end
  return first, last, found
end

-- A line of a boss's strategy, cut where the words for its abilities start and end.
---@param id string
---@param text string
---@return RaidNightGuideStretch[]
function Bosses.stretches(id, text)
  local out, from = {}, 1
  while from <= #text do
    local first, last, spell = nextSpell(Bosses.SPELLS[id] or {}, text, from)
    if not first or not last then
      out[#out + 1] = { text = text:sub(from) }
      break
    end
    if first > from then
      out[#out + 1] = { text = text:sub(from, first - 1) }
    end
    out[#out + 1] = { text = text:sub(first, last), spell = spell }
    from = last + 1
  end
  return out
end
