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
