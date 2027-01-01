-- Current: the plan in use right now, with its lookups. The one place that changes it.
---@alias RaidNightPlanFrom "site"|string "site", or the name of the leader who sent it

local _, ns = ...
---@class FeaturesPlanInUse
---@field plan RaidNightPlan?
---@field index RaidNightPlanIndex?
---@field from RaidNightPlanFrom?
local Current = ns.module("Features.PlanInUse")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type CoreCodec
local Codec = ns.module("Core.Codec")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type ServicesApi
local Api = ns.module("Services.Api")

Current.plan = nil
Current.index = nil
Current.from = nil

---@param plan RaidNightPlan?
---@param from RaidNightPlanFrom?
local function use(plan, from)
  Current.plan = plan
  Current.index = plan and Plan.index(plan) or nil
  Current.from = plan and from or nil
  Store.skips(plan and plan.raid.id or nil) -- a plan for another raid starts with nobody skipped
end

-- Called once at start-up, after the saved data was read.
function Current.restore()
  use(Store.plan())
end

-- Takes a checked plan into use and saves it. `from` is "site" or the name of the leader who sent it.
---@param plan RaidNightPlan
---@param from RaidNightPlanFrom
function Current.set(plan, from)
  Store.savePlan(plan, from, Api.now())
  use(plan, from)
  Events.emit("plan", from)
end

function Current.clear()
  Store.clearPlan()
  use(nil)
  Events.emit("plan")
end

-- Reads the text a player pasted. Returns the plan, or nil and a sentence to show.
---@param text string
---@return RaidNightPlan?, string?
function Current.importText(text)
  local raw, err = Codec.unpack(text)
  if not raw then
    return nil, err
  end
  local plan, planErr = Plan.read(raw)
  if not plan then
    return nil, planErr
  end
  Current.set(plan, "site")
  return plan
end

-- True when this player pasted the plan from the site, so theirs is the one to share with the raid.
---@return boolean
function Current.isMine()
  return Current.plan ~= nil and Current.from == "site"
end

-- The players the leader no longer invites for this raid, as a set of full names. Saved with the plan, and
-- empty again once a plan for another raid is taken into use.
---@return table<string, true>
function Current.skipped()
  return Store.skips(Current.plan and Current.plan.raid.id or nil)
end

-- Leaves a player out of "Invite" from now on (`skip` true), or takes them back in. Only a click does this.
---@param name string
---@param skip boolean
function Current.setSkipped(name, skip)
  if Current.plan then
    Current.skipped()[name] = skip or nil
  end
end
