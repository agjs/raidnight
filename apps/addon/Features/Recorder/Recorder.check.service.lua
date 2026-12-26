-- Ready checks: writes down flasks and food, and tells the leader who has none.
local _, ns = ...
---@class FeaturesRecorder
local Recorder = ns.module("Features.Recorder")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesSession
local Session = ns.module("Features.Session")
---@type FeaturesPrep
local Prep = ns.module("Features.Prep")

---@param rows RaidNightPrepRow[]
local function sayMissing(rows)
  local missing = Prep.missing(rows)
  if #missing.noFlask > 0 then
    Text.say("No flask: " .. Text.list(missing.noFlask) .. ".")
  end
  if #missing.noFood > 0 then
    Text.say("No food: " .. Text.list(missing.noFood) .. ".")
  end
end

---@param _ string
---@param preempted boolean?
function Recorder.onReadyCheckFinished(_, preempted)
  -- a check that was cut short (the leader started another, or a boss was pulled) says nothing reliable
  if preempted == true or not Recorder.shouldRecord() then
    return
  end
  local rows, readable = Recorder.checkRows(Api.members(), Api.buffNames)
  -- when the game shows no buffs at all, the check says nothing about anyone
  if not readable then
    return
  end
  Session.check(Recorder.session(true), rows, Api.now())
  Events.emit("session")
  if Api.canLead() then
    sayMissing(rows)
  end
end
