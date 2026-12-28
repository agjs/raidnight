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
---@field byKey table<string, number>
---@field allowed string[]?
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
-- anyone in the raid may roll.
---@param itemId integer
---@param itemName string
---@param allowed string[]?
---@param now number
---@return RaidNightRoll
function Loot.newRoll(itemId, itemName, allowed, now)
  local roll = { i = itemId, name = itemName, t = now, open = true, rolls = {}, byKey = {} }
  if allowed and #allowed > 0 then
    roll.allowed = {}
    roll.reserved = true
    for i = 1, #allowed do
      roll.allowed[i] = allowed[i]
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

-- Counts one roll. Returns true when it counts, or false and why not:
--   "closed", "range" (not 1-100), "not-allowed" (did not reserve the item), "again" (already rolled).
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
  if roll.byKey[key] then
    return false, "again"
  end
  roll.byKey[key] = value
  roll.rolls[#roll.rolls + 1] = { name, value }
  return true
end

-- Whether everyone who may roll has rolled, so that there is nothing left to wait for. Never true when anyone in the
-- raid may roll.
---@param roll RaidNightRoll
---@return boolean
function Loot.isComplete(roll)
  return roll.allowed ~= nil and #roll.rolls >= #roll.allowed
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

-- A tie is settled by a new roll among the tied names only.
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
