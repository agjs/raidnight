-- Boss fights: who was in them, how they ended and what the game's meter counted.
local _, ns = ...
---@class FeaturesRecorder
local Recorder = ns.module("Features.Recorder")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type FeaturesSession
local Session = ns.module("Features.Session")
---@type FeaturesMeter
local Meter = ns.module("Features.Meter")

---@param session RaidNightSession
---@param pull RaidNightPull
---@param retry boolean
local function readMeter(session, pull, retry)
  local fight = Meter.pick(Api.meterSessions(), pull.name, pull.d or 0)
  local totals, found = Recorder.meterTotals(fight, Api.meterTotals)
  if found and fight then
    Session.meter(session, pull, totals)
    local deaths = Api.meterDeaths(fight)
    if deaths then
      Session.meterDeaths(session, pull, deaths)
    end
    Events.emit("session")
  elseif retry then
    Scheduler.after(Recorder.METER_RETRY, function()
      readMeter(session, pull, false)
    end)
  end
end

---@param _ string
---@param encounterId integer?
---@param encounterName string?
function Recorder.onEncounterStart(_, encounterId, encounterName)
  if not Recorder.shouldRecord() or type(encounterId) ~= "number" then
    return
  end
  local session = Recorder.session(true)
  local name, counts = tostring(encounterName or "Boss"), Api.countsDeathEvents()
  Session.pullStart(session, encounterId, name, Api.members(), Api.now(), counts)
  Events.emit("session")
end

-- Someone or something died. Only a death during a boss fight is counted, and only a group member's.
---@param _ string
---@param guid string? nil when the game hides it
function Recorder.onUnitDied(_, guid)
  local session = Recorder.session(false)
  local pull = session and Session.openPull(session)
  if pull then
    Session.death(pull, Api.deathOf(guid))
  end
end

---@param _ string
---@param encounterId integer?
---@param success integer|boolean|nil
function Recorder.onEncounterEnd(_, encounterId, _, _, _, success)
  local session = Recorder.session(false)
  if not session then
    return
  end
  local pull = Session.pullEnd(session, encounterId, success == 1 or success == true, Api.members(), Api.now())
  if pull then
    Events.emit("session")
    Scheduler.after(Recorder.METER_DELAY, function()
      readMeter(session, pull, true)
    end)
  end
end
