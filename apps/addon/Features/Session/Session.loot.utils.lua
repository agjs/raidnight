-- Loot: who got which item, how, and the rolls behind it. Pure.
local _, ns = ...
---@class FeaturesSession
local Session = ns.module("Features.Session")
---@type FeaturesSessionPeople
local People = ns.module("Features.Session.People")

-- The same item going to the same person within this many seconds is one award, seen twice.
---@type integer
local SAME_AWARD_SECONDS = 60

-- { { key, roll }, ... }, or nil when there were no rolls. A roll for off spec keeps "off" as its third value, so
-- that the night can say how an item was won; a roll for main spec has none, as before there were tiers.
---@param session RaidNightSession
---@param rolls RaidNightRollRow[]?
---@param now number
---@return RaidNightRollRow[]?
local function rollRows(session, rolls, now)
  if not rolls or #rolls == 0 then
    return nil
  end
  local rows = {}
  for i = 1, #rolls do
    local key = People.touch(session, rolls[i][1], nil, now)
    if key then
      rows[#rows + 1] = { key, rolls[i][2], rolls[i][3] == "off" and "off" or nil }
    end
  end
  return rows
end

---@param session RaidNightSession
---@param itemId integer
---@param key string
---@param now number
---@return RaidNightAward?
local function recentAward(session, itemId, key, now)
  for i = #session.loot, 1, -1 do
    local earlier = session.loot[i]
    if now - earlier.t > SAME_AWARD_SECONDS then
      return nil
    end
    if earlier.i == itemId and earlier.to == key then
      return earlier
    end
  end
  return nil
end

-- The same award seen twice: keep the entry, and whichever sighting knows more.
---@param earlier RaidNightAward
---@param how RaidNightHow
---@param rolls RaidNightRollRow[]?
---@return RaidNightAward
local function merge(earlier, how, rolls)
  if earlier.how == "looted" and how ~= "looted" then
    earlier.how = how
    earlier.rolls = rolls or earlier.rolls
  end
  return earlier
end

---@param session RaidNightSession
---@param record RaidNightAward
---@return RaidNightAward?
local function append(session, record)
  if #session.loot >= Session.MAX_LOOT then
    return nil
  end
  session.loot[#session.loot + 1] = record
  return record
end

-- Records that `name` got an item.
--   how: one of Session.HOW; anything else counts as "looted"
--   rolls: { { name, roll }, ... } or nil
---@param session RaidNightSession
---@param itemId integer
---@param itemName string
---@param name string
---@param how string?
---@param rolls RaidNightRollRow[]?
---@param encounterId integer?
---@param now number
---@return RaidNightAward?
function Session.award(session, itemId, itemName, name, how, rolls, encounterId, now)
  local key = People.touch(session, name, nil, now)
  if not key or type(itemId) ~= "number" then
    return nil
  end
  session.last = math.max(session.last, now)
  how = Session.HOW[how] and how or "looted"
  local rows = rollRows(session, rolls, now)
  local earlier = recentAward(session, itemId, key, now)
  if earlier then
    return merge(earlier, how, rows)
  end
  return append(session, { i = itemId, name = itemName, t = now, to = key, how = how, e = encounterId, rolls = rows })
end
