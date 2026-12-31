-- Loot: the rules of one roll for one item. Pure.
---@alias RaidNightRollRefusal "closed"|"range"|"not-allowed"|"again"

-- A plain /roll (1-100) is a roll for main spec, /roll 99 (1-99) one for off spec. Any main-spec roll beats any
-- off-spec roll; within a tier the higher number wins.
---@alias RaidNightRollTier "main"|"off"

---@class RaidNightRollResult
---@field winners string[]
---@field high number
---@field tier RaidNightRollTier? the tier the winners rolled in; a result saved by an older version has none

-- A roll that was seen while the roll was open and did not count.
---@class RaidNightRefusedRoll
---@field name string
---@field value number
---@field low number
---@field high number
---@field why "range"|"not-allowed"|"again"

---@class RaidNightRoll
---@field i integer
---@field name string
---@field t number
---@field open boolean
---@field rolls RaidNightRollRow[] one row for each roller: { name, value, tier }
---@field refused RaidNightRefusedRoll[] the rolls that did not count, Loot.MAX_REFUSED at most
---@field fixed RaidNightRollTier? set when the range of a roll says nothing here: every roll is of this tier
---@field tier RaidNightRollTier? the tier of the winners, once the roll is closed
---@field byKey table<string, RaidNightRollRow> each roller's row: their best roll
---@field taken table<string, integer> how many rolls of each roller were counted
---@field counted integer how many rolls were counted in all
---@field allowed string[]? each name once
---@field times table<string, integer>? how many rolls each allowed name has: one for every reserve on the item
---@field due integer? how many rolls the allowed names have together
---@field reserved boolean?
---@field winners string[]?
---@field high number?
---@field link string? set by the loot desk
---@field ends number? when the roll ends by itself; set by the loot desk
---@field following string? the leader whose roll this is, on the addon of a player who only watches it
---@field rerolls integer? set by the loot desk

local _, ns = ...
---@class FeaturesLoot
local Loot = ns.module("Features.Loot")
---@type CoreText
local Text = ns.module("Core.Text")

-- Starts a roll. `allowed` is the list of names who may roll (the players who reserved the item), or nil when
-- anyone in the raid may roll. A name that is in the list twice reserved the item twice and may roll twice.
---@param itemId integer
---@param itemName string
---@param allowed string[]?
---@param now number
---@return RaidNightRoll
function Loot.newRoll(itemId, itemName, allowed, now)
  local roll = { i = itemId, name = itemName, t = now, open = true, rolls = {}, refused = {}, byKey = {}, taken = {} }
  roll.counted = 0
  if allowed and #allowed > 0 then
    local names, times = Text.tally(allowed)
    roll.allowed, roll.times, roll.due = names, {}, #allowed
    roll.reserved = true
    -- Only the reservers roll, and a reserve is a reserve: one who types /roll 99 out of habit is not ranked
    -- below another reserver, so both ranges are the same tier here.
    roll.fixed = "main"
    for i = 1, #names do
      roll.times[Text.fold(names[i])] = times[names[i]]
    end
  end
  return roll
end

-- The key a roll is counted under, or nil when this name may not roll. A name allowed by its first name alone
-- ("Brakk" for "Brakk Stonehollow") must fit exactly one allowed name.
---@param roll RaidNightRoll
---@param name string
---@return string?
local function allowedKey(roll, name)
  if not roll.allowed then
    return Text.fold(name)
  end
  local match
  for i = 1, #roll.allowed do
    if Text.sameName(roll.allowed[i], name) then
      if match then
        return nil
      end
      match = roll.allowed[i]
    end
  end
  return match and Text.fold(match) or nil
end

-- Uses up one of a roller's rolls: one, or one for each of their reserves on the item. False when none is left.
---@param roll RaidNightRoll
---@param key string
---@return boolean
local function takeTurn(roll, key)
  local taken = roll.taken[key] or 0
  if taken >= (roll.times and roll.times[key] or 1) then
    return false
  end
  roll.taken[key] = taken + 1
  roll.counted = roll.counted + 1
  return true
end

-- The tier a roll of this range is in, or nil for a range that is neither /roll nor /roll 99.
---@param roll RaidNightRoll
---@param low number
---@param high number
---@return RaidNightRollTier?
local function tierOf(roll, low, high)
  if low ~= 1 or (high ~= 100 and high ~= 99) then
    return nil
  end
  return roll.fixed or (high == 100 and "main" or "off")
end

-- Whether a roll beats the one in a row: main spec beats off spec, and in the same tier the higher number wins.
---@param tier RaidNightRollTier
---@param value number
---@param row RaidNightRollRow
---@return boolean
local function beats(tier, value, row)
  if tier ~= row[3] then
    return tier == "main"
  end
  return value > row[2]
end

-- Remembers a roll that was seen while the roll was open and did not count, so the window can say so. The first
-- Loot.MAX_REFUSED are kept.
---@param roll RaidNightRoll
---@param name string
---@param value number
---@param low number
---@param high number
---@param why "range"|"not-allowed"|"again"
function Loot.noteRefused(roll, name, value, low, high, why)
  if roll.open and #roll.refused < Loot.MAX_REFUSED then
    roll.refused[#roll.refused + 1] = { name = name, value = value, low = low, high = high, why = why }
  end
end

-- One roller's standing roll: their only one, or the best of the ones they had.
---@param roll RaidNightRoll
---@param key string
---@param name string
---@param value number
---@param tier RaidNightRollTier
local function stand(roll, key, name, value, tier)
  local row = roll.byKey[key]
  if not row then
    row = { name, value, tier }
    roll.byKey[key] = row
    roll.rolls[#roll.rolls + 1] = row
  elseif beats(tier, value, row) then
    row[2], row[3] = value, tier
  end
end

-- Counts one roll. Returns true when it counts, or false and why not:
--   "closed", "range" (neither 1-100 nor 1-99), "not-allowed" (did not reserve the item), "again" (already rolled
--   as often as they may: once, or once for each of their reserves on the item).
-- A player's best roll is the one that stands: `roll.rolls` has one row for each player, { name, value, tier }.
-- A roll that does not count while the roll is open is remembered in `roll.refused`, with why.
---@param roll RaidNightRoll
---@param name string
---@param value number
---@param low number
---@param high number
---@return boolean counted
---@return RaidNightRollRefusal? why
function Loot.addRoll(roll, name, value, low, high)
  if not roll.open then
    return false, "closed"
  end
  local tier = tierOf(roll, low, high)
  if not tier then
    Loot.noteRefused(roll, name, value, low, high, "range")
    return false, "range"
  end
  local key = allowedKey(roll, name)
  if not key then
    Loot.noteRefused(roll, name, value, low, high, "not-allowed")
    return false, "not-allowed"
  end
  if not takeTurn(roll, key) then
    Loot.noteRefused(roll, name, value, low, high, "again")
    return false, "again"
  end
  stand(roll, key, name, value, tier)
  return true
end

-- Whether everyone who may roll has rolled as often as they may, so that there is nothing left to wait for. Never
-- true when anyone in the raid may roll.
---@param roll RaidNightRoll
---@return boolean
function Loot.isComplete(roll)
  return roll.due ~= nil and roll.counted >= roll.due
end

-- The highest roll among the rows of one tier, and who rolled it. A row without a tier is from a version that
-- knew of main spec only.
---@param rows RaidNightRollRow[]
---@param tier RaidNightRollTier
---@return string[] winners
---@return number high
local function best(rows, tier)
  local high, winners = 0, {}
  for i = 1, #rows do
    local name, value = rows[i][1], rows[i][2]
    if (rows[i][3] or "main") ~= tier then
      value = -1
    end
    if value > high then
      high, winners = value, { name }
    elseif value == high then
      winners[#winners + 1] = name
    end
  end
  return winners, high
end

-- Closes the roll and returns { winners = { names with the highest roll }, high = that roll, tier }.
-- The winners are the highest among the main-spec rolls, and only when nobody rolled for main spec the highest
-- among the off-spec rolls. More than one winner is a tie; nobody rolling gives no winners.
---@param roll RaidNightRoll
---@return RaidNightRollResult
function Loot.finishRoll(roll)
  roll.open = false
  local tier = "main"
  local winners, high = best(roll.rolls, tier)
  if #winners == 0 then
    local others, otherHigh = best(roll.rolls, "off")
    if #others > 0 then
      winners, high, tier = others, otherHigh, "off"
    end
  end
  roll.winners, roll.high, roll.tier = winners, high, tier
  return { winners = winners, high = high, tier = tier }
end

-- A tie is settled by a new roll among the tied names only: one roll each, however many reserves they had. The
-- tied players are of one tier already, so in the roll-off /roll and /roll 99 count alike and the higher number
-- wins; the result keeps the tier of the tie.
---@param roll RaidNightRoll
---@param now number
---@return RaidNightRoll
function Loot.rerollTie(roll, now)
  local again = Loot.newRoll(roll.i, roll.name, roll.winners, now)
  again.reserved = roll.reserved
  again.fixed = roll.tier or "main"
  return again
end

-- How many rolls a name has in this roll and how many of them were counted: one, or one for each reserve. Nil
-- when the name may not roll.
---@param roll RaidNightRoll
---@param name string
---@return integer? has
---@return integer? took
function Loot.turns(roll, name)
  local key = allowedKey(roll, name)
  if not key then
    return nil
  end
  return roll.times and roll.times[key] or 1, roll.taken[key] or 0
end

-- How the item was won, for the record: "reserve" when only the players who reserved it rolled, else "roll".
---@param roll RaidNightRoll
---@return RaidNightHow
function Loot.how(roll)
  return roll.reserved and "reserve" or "roll"
end
