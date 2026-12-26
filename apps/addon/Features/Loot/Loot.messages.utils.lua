-- Loot: reading the game's loot and roll messages. Pure.
---@class RaidNightPattern
---@field [1] string the Lua pattern
---@field [2] integer[] the argument number of each capture

---@class RaidNightLootPatterns
---@field roll RaidNightPattern?
---@field loot RaidNightPattern[]
---@field selfLoot RaidNightPattern[]

local _, ns = ...
---@class FeaturesLoot
local Loot = ns.module("Features.Loot")
---@type CoreText
local Text = ns.module("Core.Text")

-- The game's own message formats, in the client's language, are passed in:
--   formats = {
--     roll = "%s rolls %d (%d-%d)",
--     loot = { "%s receives loot: %s.", ... },
--     selfLoot = { "You receive loot: %s.", ... },
--   }
-- Loot.patterns(formats) prepares them once.
---@param formats RaidNightChatFormats
---@return RaidNightLootPatterns
function Loot.patterns(formats)
  local prepared = { loot = {}, selfLoot = {} }
  if formats.roll then
    prepared.roll = { Text.formatToPattern(formats.roll) }
  end
  for _, kind in ipairs({ "loot", "selfLoot" }) do
    for _, fmt in ipairs(formats[kind] or {}) do
      prepared[kind][#prepared[kind] + 1] = { Text.formatToPattern(fmt) }
    end
  end
  return prepared
end

-- "Brakk rolls 87 (1-100)" -> { name = "Brakk", roll = 87, low = 1, high = 100 }, or nil for any other message.
---@param patterns RaidNightLootPatterns
---@param text string?
---@return {name: string, roll: number, low: number, high: number}?
function Loot.parseRoll(patterns, text)
  if not patterns.roll or type(text) ~= "string" then
    return nil
  end
  local args = Text.matchFormat(text, patterns.roll[1], patterns.roll[2])
  if not args then
    return nil
  end
  local roll, low, high = tonumber(args[2]), tonumber(args[3]), tonumber(args[4])
  if not (args[1] and roll and low and high) then
    return nil
  end
  return { name = args[1], roll = roll, low = low, high = high }
end

-- The arguments of the first format that fits the message and passes `accept`, or nil.
---@param formats RaidNightPattern[]
---@param text string
---@param accept fun(args: string[]): boolean
---@return string[]?
local function firstMatch(formats, text, accept)
  for i = 1, #formats do
    local args = Text.matchFormat(text, formats[i][1], formats[i][2])
    if args and accept(args) then
      return args
    end
  end
  return nil
end

---@param args string[]
---@return boolean
local function namesAnItem(args)
  return args[1] and Loot.itemId(args[2]) ~= nil
end

---@param args string[]
---@return boolean
local function isAnItem(args)
  return Loot.itemId(args[1]) ~= nil
end

-- "Brakk receives loot: [link]." -> { name = "Brakk", link = "..." }
-- "You receive loot: [link]." -> { self = true, link }
-- Returns nil for any other message.
---@param patterns RaidNightLootPatterns
---@param text string?
---@return {name: string?, self: true?, link: string}?
function Loot.parseLoot(patterns, text)
  if type(text) ~= "string" then
    return nil
  end
  local other = firstMatch(patterns.loot, text, namesAnItem)
  if other then
    return { name = other[1], link = other[2] }
  end
  local own = firstMatch(patterns.selfLoot, text, isAnItem)
  if own then
    return { self = true, link = own[1] }
  end
  return nil
end
