-- The game's damage meter.
local _, ns = ...
---@alias RaidNightMeterKind "dmg"|"heal"|"taken"

---@class RaidNightFight
---@field id integer
---@field name string?
---@field seconds number?

---@class ServicesApi
local Api = ns.module("Services.Api")
local call, plain = Api.call, Api.plain

-- The meter's own numbers for what it measures. Read from the client when it lists them.
---@type table<RaidNightMeterKind, { enumName: string, fallback: integer }>
local METER_TYPES = {
  dmg = { enumName = "DamageDone", fallback = 0 },
  heal = { enumName = "HealingDone", fallback = 2 },
  taken = { enumName = "DamageTaken", fallback = 7 },
}

---@param kind RaidNightMeterKind
---@return integer
local function meterType(kind)
  local wanted = METER_TYPES[kind]
  local enum = Enum and Enum.DamageMeterType
  return (enum and enum[wanted.enumName]) or wanted.fallback
end

-- What a client may call the meter's list of deaths.
---@type string[]
local DEATHS_NAMES = { "Deaths", "Death" }

-- The meter's own number for deaths, or nil when this client's meter does not count them. There is no number to
-- fall back on here: without the client's word for it, the addon would be reading some other list as deaths.
---@return integer?
function Api.meterDeathsType()
  local enum = Enum and Enum.DamageMeterType
  if type(enum) ~= "table" then
    return nil
  end
  for i = 1, #DEATHS_NAMES do
    local number = plain(enum[DEATHS_NAMES[i]])
    if type(number) == "number" then
      return number
    end
  end
  return nil
end

---@return boolean
function Api.meterAvailable()
  local meter = C_DamageMeter
  if not (meter and meter.GetAvailableCombatSessions and meter.GetCombatSessionFromID) then
    return false
  end
  if meter.IsDamageMeterAvailable then
    return call(meter.IsDamageMeterAvailable) == true
  end
  return true
end

---@param session any
---@return RaidNightFight?
local function fightFrom(session)
  local id = type(session) == "table" and plain(session.sessionID)
  if not id then
    return nil
  end
  return { id = id, name = plain(session.name), seconds = plain(session.durationSeconds) }
end

-- The fights the meter holds: { { id, name, seconds }, ... }, oldest first.
---@return RaidNightFight[]
function Api.meterSessions()
  local fights = {}
  if not Api.meterAvailable() then
    return fights
  end
  local sessions = call(C_DamageMeter.GetAvailableCombatSessions)
  if type(sessions) ~= "table" then
    return fights
  end
  for i = 1, #sessions do
    fights[#fights + 1] = fightFrom(sessions[i])
  end
  return fights
end

---@param sources table[]
---@return [string, number][]
local function totalRows(sources)
  local rows = {}
  for i = 1, #sources do
    local source = sources[i]
    local name, amount = plain(source.name), plain(source.totalAmount)
    if type(name) == "string" and type(amount) == "number" then
      rows[#rows + 1] = { name, amount }
    end
  end
  return rows
end

-- One fight's totals per player: { { name, amount }, ... } for kind "dmg", "heal" or "taken".
-- Returns nil when the meter has nothing readable for that fight.
---@param sessionId integer
---@param kind RaidNightMeterKind
---@return [string, number][]?
function Api.meterTotals(sessionId, kind)
  if not Api.meterAvailable() then
    return nil
  end
  local session = call(C_DamageMeter.GetCombatSessionFromID, sessionId, meterType(kind))
  local sources = type(session) == "table" and session.combatSources
  if type(sources) ~= "table" then
    return nil
  end
  return totalRows(sources)
end

-- The meter lists one row for each death. A row whose name the game hides makes the whole list useless: the
-- death could be anyone's.
---@param sources table[]
---@return [string, number][]?
local function deathRows(sources)
  local rows = {}
  for i = 1, #sources do
    local name = type(sources[i]) == "table" and plain(sources[i].name)
    if type(name) ~= "string" then
      return nil
    end
    rows[#rows + 1] = { name, 1 }
  end
  return rows
end

-- One fight's deaths: { { name, 1 }, ... }, a row for each time someone died, so a name can be there twice.
-- An empty list says nobody died. Returns nil when the meter does not count deaths or cannot be read.
---@param sessionId integer
---@return [string, number][]?
function Api.meterDeaths(sessionId)
  local kind = Api.meterDeathsType()
  if not (kind and Api.meterAvailable()) then
    return nil
  end
  local session = call(C_DamageMeter.GetCombatSessionFromID, sessionId, kind)
  local sources = type(session) == "table" and session.combatSources
  if type(sources) ~= "table" then
    return nil
  end
  return deathRows(sources)
end
