-- Deaths in a boss fight. The game's damage meter is asked first (Api.meterDeaths). A client whose meter does not
-- count deaths tells of each one with the UNIT_DIED event, and this file says who such an event is about.
--
-- Who was dead when a fight ended is never used as a count: after a wipe that is everyone, after a kill hardly
-- anyone, and neither says how often people died.
local _, ns = ...
---@alias RaidNightDeathsSource "meter"|"events"

---@class ServicesApi
local Api = ns.module("Services.Api")
local call, plain = Api.call, Api.plain

---@type (fun(value: any): boolean)?
local isSecret = issecretvalue

-- Death events can be counted only when the game says whose they are, and whether a hunter is only feigning.
---@return boolean
function Api.countsDeathEvents()
  return type(UnitTokenFromGUID) == "function" and type(UnitIsFeignDeath) == "function"
end

-- Where this client's deaths come from: its meter, its death events, or nil when it offers neither.
---@return RaidNightDeathsSource?
function Api.deathsSource()
  if Api.meterAvailable() and Api.meterDeathsType() then
    return "meter"
  end
  return Api.countsDeathEvents() and "events" or nil
end

-- The group member behind a unit, as the group list names them. False for a unit that is no group member: a pet,
-- an enemy, a target. Nil when the game hides the name.
---@param unit string
---@return string|false|nil
local function memberName(unit)
  local index = unit:match("^raid(%d+)$")
  if index then
    return plain((call(GetRaidRosterInfo, tonumber(index))))
  end
  if unit == "player" or unit:match("^party%d$") then
    return plain((call(UnitName, unit)))
  end
  return false
end

-- The unit the game knows a GUID by. Nil with `known` for a GUID that is nobody around; not known when the game
-- raised an error or hid the answer.
---@param guid string
---@return string? unit
---@return boolean known
local function unitOf(guid)
  local ok, unit = pcall(UnitTokenFromGUID, guid)
  if not ok or (isSecret and isSecret(unit)) then
    return nil, false
  end
  if unit == nil then
    return nil, true
  end
  return type(unit) == "string" and unit or nil, type(unit) == "string"
end

-- Api.deathOf(guid) -> who a UNIT_DIED event is about.
--   name, true   that group member died
--   nil, true    nobody of the group did: a pet, an enemy, or a hunter feigning death
--   nil, false   the game would not say, so this fight's deaths cannot be counted
---@param guid any
---@return string? name
---@return boolean known
function Api.deathOf(guid)
  if type(guid) ~= "string" or not Api.countsDeathEvents() then
    return nil, false
  end
  local unit, known = unitOf(guid)
  if not unit then
    return nil, known
  end
  local name = memberName(unit)
  if name == false then
    return nil, true
  end
  local feigning = plain((call(UnitIsFeignDeath, unit)))
  if type(name) ~= "string" or type(feigning) ~= "boolean" then
    return nil, false
  end
  if feigning then
    return nil, true
  end
  return name, true
end
