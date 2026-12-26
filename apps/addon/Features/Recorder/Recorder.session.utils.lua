-- Questions about the session being recorded. Pure.
local _, ns = ...
---@class FeaturesRecorder
local Recorder = ns.module("Features.Recorder")

-- True when the session is from another raid than the plan's, or from another night.
---@param session RaidNightSession
---@param plan RaidNightPlan?
---@param now number
---@return boolean?
function Recorder.isFromAnotherNight(session, plan, now)
  local otherRaid = plan and session.raid and session.raid ~= plan.raid.id
  return otherRaid or now - session.last > Recorder.STALE_SECONDS
end

-- The encounter id of the boss the loot of this moment belongs to, or nil.
---@param session RaidNightSession
---@param now number
---@return integer?
function Recorder.lastKill(session, now)
  local pull = session.pulls[#session.pulls]
  if pull and pull.kill and pull.d and now - (pull.t + pull.d) <= Recorder.LOOT_WINDOW_SECONDS then
    return pull.e
  end
  return nil
end
