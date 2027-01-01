-- What the leader's addon tells the raid's addons about the loot, as short lines of text: what dropped, which
-- item is rolled for, and how the roll ended. They travel under a prefix of their own, which an addon from before
-- this never asked the game for: it does not get them at all. Pure.
--
--   D~<part>~<parts>~<id>=<name>;<id>=<name>...   what dropped, in as many lines as it takes
--   S~<id>~<seconds>~<r or o>~<name>~<who>        a roll started: for the reservers or open; <who> is the names
--                                                 that may roll, when the plan does not say (a tie's roll-off)
--   E~<id>~<main or off>~<high>~<winners>         a roll ended
--   X~<id>                                        a roll was called off
--
-- Names are joined with ";". Nothing that arrives is trusted: a line that does not fit is dropped.

---@class RaidNightLootNews
---@field kind "drops"|"roll"|"end"|"cancel"
---@field part integer? drops
---@field parts integer? drops
---@field items { id: integer, name: string }[]? drops
---@field item integer? roll, end, cancel
---@field name string? roll
---@field seconds integer? roll
---@field reserved boolean? roll
---@field allowed string[]? roll
---@field tier RaidNightRollTier? end
---@field high integer? end
---@field winners string[]? end

local _, ns = ...
---@class FeaturesSync
local Sync = ns.module("Features.Sync")
---@class FeaturesSyncLoot
---@field MAX_LINE integer
---@field MAX_PARTS integer
---@field MAX_SECONDS integer
local Loot = ns.module("Features.Sync.Loot")

Loot.MAX_LINE = 240 -- an addon message holds 255 characters
Loot.MAX_PARTS = 20
Loot.MAX_SECONDS = 600

-- A name as it travels: without the characters that separate the fields.
---@param text string
---@return string
local function clean(text)
  return (tostring(text):gsub("[~;=]", " "))
end

---@param names string[]?
---@return string
local function joined(names)
  local out = {}
  for index, name in ipairs(names or {}) do
    out[index] = clean(name)
  end
  return table.concat(out, ";")
end

---@param text string?
---@return string[]
local function split(text)
  local out = {}
  for name in (text or ""):gmatch("[^;]+") do
    out[#out + 1] = name
  end
  return out
end

-- The lines that tell what dropped: as many as it takes for no line to be too long.
---@param drops { id: integer, name: string }[]
---@return string[]
function Sync.dropLines(drops)
  local bodies, body = {}, ""
  for _, drop in ipairs(drops) do
    local entry = drop.id .. "=" .. clean(drop.name)
    if body ~= "" and #body + #entry + 1 > Loot.MAX_LINE - 12 then
      bodies[#bodies + 1], body = body, ""
    end
    body = body == "" and entry or (body .. ";" .. entry)
  end
  bodies[#bodies + 1] = body
  local lines = {}
  for part, text in ipairs(bodies) do
    lines[part] = "D~" .. part .. "~" .. #bodies .. "~" .. text
  end
  return lines
end

-- The line that tells of a roll's start. The names that may roll go with it when they fit and the plan does not
-- say them: without them a reserve roll is for the players each addon's own plan names.
---@param roll RaidNightRoll
---@param seconds number
---@param named boolean whether to name who may roll
---@return string
function Sync.rollLine(roll, seconds, named)
  local kind = roll.reserved and "r" or "o"
  local line = table.concat({ "S", roll.i, math.floor(seconds), kind, clean(roll.name) }, "~")
  local who = named and joined(roll.allowed) or ""
  return (#line + #who + 1 <= Loot.MAX_LINE) and (line .. "~" .. who) or (line .. "~")
end

---@param itemId integer
---@param result RaidNightRollResult
---@return string
function Sync.endLine(itemId, result)
  local winners = joined(result.winners)
  local line = table.concat({ "E", itemId, result.tier or "main", result.high }, "~")
  return (#line + #winners + 1 <= Loot.MAX_LINE) and (line .. "~" .. winners) or (line .. "~")
end

---@param itemId integer
---@return string
function Sync.cancelLine(itemId)
  return "X~" .. itemId
end

---@param text string?
---@param most integer
---@return integer?
local function whole(text, most)
  local number = tonumber(text)
  if number and number >= 0 and number <= most and number == math.floor(number) then
    return number
  end
  return nil
end

-- An item's id as it arrived, or nil for anything that is not one.
---@param text string?
---@return integer?
local function itemOf(text)
  local item = whole(text, 2 ^ 31)
  return item and item >= 1 and item or nil
end

-- A name as it arrived, or one made of the item's id when none came.
---@param text string?
---@param item integer
---@return string
local function nameOr(text, item)
  return (text or "") ~= "" and text or ("Item " .. item)
end

---@type table<string, fun(fields: string[]): RaidNightLootNews?>
local READ = {
  D = function(fields)
    local part, parts = whole(fields[2], Loot.MAX_PARTS), whole(fields[3], Loot.MAX_PARTS)
    if not (part and parts and part >= 1 and part <= parts) then
      return nil
    end
    local items = {}
    for id, name in (fields[4] or ""):gmatch("(%d+)=([^;]*)") do
      items[#items + 1] = { id = tonumber(id), name = name ~= "" and name or ("Item " .. id) }
    end
    return { kind = "drops", part = part, parts = parts, items = items }
  end,
  S = function(fields)
    local item, seconds = itemOf(fields[2]), whole(fields[3], Loot.MAX_SECONDS)
    if not (item and seconds and (fields[4] == "r" or fields[4] == "o")) then
      return nil
    end
    local allowed = split(fields[6])
    return {
      kind = "roll",
      item = item,
      seconds = seconds,
      reserved = fields[4] == "r",
      name = nameOr(fields[5], item),
      allowed = #allowed > 0 and allowed or nil,
    }
  end,
  E = function(fields)
    local item, high = itemOf(fields[2]), whole(fields[4], 100)
    if not (item and high and (fields[3] == "main" or fields[3] == "off")) then
      return nil
    end
    return { kind = "end", item = item, tier = fields[3], high = high, winners = split(fields[5]) }
  end,
  X = function(fields)
    local item = itemOf(fields[2])
    return item and { kind = "cancel", item = item } or nil
  end,
}

-- Reads a line about the loot, or nil for anything that is not one.
---@param message any
---@return RaidNightLootNews?
function Sync.readLootLine(message)
  if type(message) ~= "string" or #message > 255 then
    return nil
  end
  local fields = {}
  for field in (message .. "~"):gmatch("([^~]*)~") do
    fields[#fields + 1] = field
  end
  local read = READ[fields[1]]
  return read and read(fields) or nil
end
