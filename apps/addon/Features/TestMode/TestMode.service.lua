-- Test mode: the whole addon on a pretend raid, for trying it alone. `/rn test` switches it.
--
-- It rests on three seams and nothing else, so the features run exactly the code of a raid night:
--   * Api.pretend puts a pretend world behind Services/Api: what the features read comes from it, and what they
--     would do to the game (chat, addon messages, invites, group moves, master loot) stops there;
--   * Events.divert keeps the game's own events from the features, which hear only the pretended ones;
--   * Store.startScratch sets the saved data aside, so the plan, the night's record and the loot desk of a test
--     live in memory and RaidNightDB stays as it was, also across a reload in the middle.
-- Test mode itself is never saved: after a reload the addon is in normal mode.
--
-- This file switches it on and off. TestMode.night.service.lua plays the night forward.
---@class RaidNightTestStatus
---@field sample boolean
---@field here integer
---@field waiting integer
---@field loot integer
---@field last string?
---@field held RaidNightHeldBack

local _, ns = ...
---@class FeaturesTestMode
local TestMode = ns.module("Features.TestMode")
---@class FeaturesTestModeState
---@field world RaidNightTestWorld? set while test mode is on
local State = ns.module("Features.TestMode.State")
---@type FeaturesTestModeWorld
local World = ns.module("Features.TestMode.World")
---@type FeaturesTestModeTour
local Tour = ns.module("Features.TestMode.Tour")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")
---@type FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@type FeaturesGroups
local Groups = ns.module("Features.Groups")
---@type FeaturesSync
local Sync = ns.module("Features.Sync")

---@return boolean
function TestMode.on()
  return State.world ~= nil
end

-- The saved data in use changed under the features: each reads it again and drops what it had under way.
local function settle()
  Current.restore()
  Desk.reload()
  Groups.stop()
  Sync.reset()
end

---@param event string
local function onGameEvent(event)
  if event == "GROUP_ROSTER_UPDATE" and Api.inRealGroup() then
    TestMode.leave("You are in a group now.")
    Events.pretend("GROUP_ROSTER_UPDATE") -- the features missed it
  end
end

-- `pasted` is a plan the player pasted while test mode was on; otherwise the loaded plan or the sample is used.
---@param pasted RaidNightPlan?
---@return RaidNightTestWorld
local function begin(pasted)
  local plan, sample = World.plan(pasted or Current.plan)
  Store.startScratch()
  Store.savePlan(plan, "site")
  settle()
  local world = World.build(plan, Current.index --[[@as RaidNightPlanIndex]], Api.playerName())
  world.sample = sample
  State.world = world
  Api.pretend(world)
  Events.divert(onGameEvent)
  Tour.begin()
  return world
end

---@param forgetTour boolean? the test is over, not only starting again
local function finish(forgetTour)
  Tour.halt(forgetTour)
  Events.divert(nil)
  Api.pretend(nil)
  State.world = nil
  Store.endScratch()
  settle()
end

-- Why test mode cannot start right now, as a sentence, or nil when it can.
---@return string?
local function blocked()
  if Api.inRealGroup() or Api.inRealCombat() then
    return "Test mode starts only outside a group and out of combat."
  end
  if Desk.roll or Groups.running() or Sync.isSharing() then
    return "A roll, a sort or a share is still running. Try again when it has ended."
  end
  return nil
end

-- Returns true, or false and a sentence to show.
---@return boolean, string?
function TestMode.enter()
  if State.world then
    return true
  end
  local why = blocked()
  if why then
    return false, why
  end
  local count = Text.plural(#begin().members, "player")
  Text.say("Test mode is on: a pretend raid of " .. count .. ". Nothing reaches the game or your saved data.")
  Events.emit("roster")
  return true
end

---@param why string? said first, when test mode ends by itself
function TestMode.leave(why)
  if not State.world then
    return
  end
  finish(true)
  Text.say((why and (why .. " ") or "") .. "Test mode is off. Your plan and your saved record are as they were.")
  Events.emit("roster")
end

-- Starts the test again from the plan that was loaded before it.
function TestMode.reset()
  if State.world then
    finish()
    begin()
    Text.say("The test starts again.")
    Events.emit("roster")
  end
end

---@return boolean, string?
function TestMode.toggle()
  if State.world then
    TestMode.leave()
    return true
  end
  return TestMode.enter()
end

-- What the Test tab shows, or nil when test mode is off.
---@return RaidNightTestStatus?
function TestMode.status()
  local world = State.world
  if not world then
    return nil
  end
  return {
    sample = world.sample == true,
    here = #world.members,
    waiting = #world.waiting,
    loot = #world.loot,
    last = world.last,
    held = world.held,
  }
end

function TestMode.init()
  Tour.init()
  -- A plan pasted while test mode is on is the test's plan from then on, and only the test's.
  Events.subscribe("plan", function(_, from)
    local pasted = Current.plan
    if State.world and from == "site" and pasted then
      finish()
      begin(pasted)
      Text.say("This plan is for the test only. Paste it again after test mode to keep it.")
    end
  end)
end
