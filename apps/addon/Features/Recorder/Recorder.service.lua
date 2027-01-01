-- Recorder: listens to the game and writes the raid night into the session (who was there, boss fights, ready
-- checks, loot). All decisions are in pure functions; the services only connect events to them.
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

local function onRoster()
  Events.emit("roster")
  local session = Recorder.session(false)
  if session and Recorder.shouldRecord() then
    Session.seen(session, Api.members(), Api.now())
  end
end

-- A fight that was open when the game reloaded went on unheard: the deaths counted for it are not all of them.
local function distrustOpenPull()
  local session = Recorder.session(false)
  local open = session and Session.openPull(session)
  if open then
    Session.deathsUnsure(open)
  end
end

function Recorder.init()
  Recorder.prepareLoot()
  distrustOpenPull()
  Events.on("GROUP_ROSTER_UPDATE", function()
    Scheduler.debounce("roster", 2, onRoster)
  end)
  Events.on("ENCOUNTER_START", Recorder.onEncounterStart)
  Events.on("ENCOUNTER_END", Recorder.onEncounterEnd)
  if Api.countsDeathEvents() then
    Events.on("UNIT_DIED", Recorder.onUnitDied)
  end
  Events.on("READY_CHECK_FINISHED", Recorder.onReadyCheckFinished)
  Events.on("CHAT_MSG_LOOT", Recorder.onLootMessage)
end
