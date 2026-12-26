-- The session being recorded: when recording happens, when a new session starts and when it ends.
local _, ns = ...
---@class FeaturesRecorder
local Recorder = ns.module("Features.Recorder")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type FeaturesSession
local Session = ns.module("Features.Session")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")

-- Recording happens in a raid group, or in any group while a plan is loaded (a 10-player raid may be a party
-- for a moment while it forms).
---@return boolean
function Recorder.shouldRecord()
  return Api.inRaid() or (Api.inGroup() and Current.plan ~= nil)
end

-- The stored session, closed first when it belongs to another night or another raid.
---@param plan RaidNightPlan?
---@param now number
---@return RaidNightSession?
local function openSession(plan, now)
  local session = Store.session()
  if session and Recorder.isFromAnotherNight(session, plan, now) then
    Store.closeSession()
    return nil
  end
  return session
end

-- The session being recorded. With `create`, starts one when there is none or the last one is from another night
-- or another raid.
---@param create boolean
---@return RaidNightSession?
---@overload fun(create: true): RaidNightSession
function Recorder.session(create)
  local plan = Current.plan
  local now = Api.now()
  local session = openSession(plan, now)
  if not session and create then
    session = Store.addSession(Session.new(plan and plan.raid.id or nil, now))
    Events.emit("session")
  end
  if session and not session.raid and plan then
    session.raid = plan.raid.id
  end
  return session
end

-- Closes the session, so the next fight starts a new one.
function Recorder.finish()
  Store.closeSession()
  Events.emit("session")
end
