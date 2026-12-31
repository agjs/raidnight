-- Loot: the rules of one roll for one item. Pure.
---@alias RaidNightRollRefusal "closed"|"range"|"not-allowed"|"again"

---@class RaidNightRollResult
---@field winners string[]
---@field high number

---@class RaidNightRoll
---@field i integer
---@field name string
---@field t number
---@field open boolean
---@field rolls RaidNightRollRow[]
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
  local roll = { i = itemId, name = itemName, t = now, open = true, rolls = {}, byKey = {}, taken = {}, counted = 0 }
  if allowed and #allowed > 0 then
    local names, times = Text.tally(allowed)
    roll.allowed, roll.times, roll.due = names, {}, #allowed
    roll.reserved = true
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

-- Counts one roll. Returns true when it counts, or false and why not:
--   "closed", "range" (not 1-100), "not-allowed" (did not reserve the item), "again" (already rolled as often as
--   they may: once, or once for each of their reserves on the item).
-- A player's best roll is the one that stands: `roll.rolls` has one row for each player.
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
  if low ~= 1 or high ~= 100 then
    return false, "range"
  end
  local key = allowedKey(roll, name)
  if not key then
    return false, "not-allowed"
  end
  if not takeTurn(roll, key) then
    return false, "again"
  end
  local row = roll.byKey[key]
  if not row then
    row = { name, value }
    roll.byKey[key] = row
    roll.rolls[#roll.rolls + 1] = row
  elseif value > row[2] then
    row[2] = value
  end
  return true
end

-- Whether everyone who may roll has rolled as often as they may, so that there is nothing left to wait for. Never
-- true when anyone in the raid may roll.
---@param roll RaidNightRoll
---@return boolean
function Loot.isComplete(roll)
  return roll.due ~= nil and roll.counted >= roll.due
end

-- Closes the roll and returns { winners = { names with the highest roll }, high = that roll }.
-- More than one winner is a tie; nobody rolling gives no winners.
---@param roll RaidNightRoll
---@return RaidNightRollResult
function Loot.finishRoll(roll)
  roll.open = false
  local high, winners = 0, {}
  for i = 1, #roll.rolls do
    local name, value = roll.rolls[i][1], roll.rolls[i][2]
    if value > high then
      high, winners = value, { name }
    elseif value == high then
      winners[#winners + 1] = name
    end
  end
  roll.winners, roll.high = winners, high
  return { winners = winners, high = high }
end

-- A tie is settled by a new roll among the tied names only: one roll each, however many reserves they had.
---@param roll RaidNightRoll
---@param now number
---@return RaidNightRoll
function Loot.rerollTie(roll, now)
  local again = Loot.newRoll(roll.i, roll.name, roll.winners, now)
  again.reserved = roll.reserved
  return again
end

-- How the item was won, for the record: "reserve" when only the players who reserved it rolled, else "roll".
---@param roll RaidNightRoll
---@return RaidNightHow
function Loot.how(roll)
  return roll.reserved and "reserve" or "roll"
end
