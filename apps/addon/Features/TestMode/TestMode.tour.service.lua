-- Test mode's tour, running: where the player is, what the guide's button does, and when a step is over.
-- The steps themselves are in TestMode.tour.utils.lua. The tour only plays the night forward with the same
-- buttons the Test tab has; nothing here knows more about the game than they do.
---@class RaidNightTourState
---@field at integer the step the player is at
---@field free boolean exploring freely: the steps are set aside
---@field clicked boolean the button the step asks for was pressed
---@field rolling RaidNightRoll? the roll the pretend raid is about to roll for
---@field quiet boolean? with every loot handed out by itself: nothing has happened to the loot for a while

local _, ns = ...
---@class FeaturesTestMode
local TestMode = ns.module("Features.TestMode")
---@class FeaturesTestModeTour
local Tour = ns.module("Features.TestMode.Tour")
---@type FeaturesTestModeState
local State = ns.module("Features.TestMode.State")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")
---@type FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@type FeaturesGroups
local Groups = ns.module("Features.Groups")

---@type RaidNightTourState?
local state

-- What the guide's button plays, by step.
---@type table<string, RaidNightTestStep>
local PLAYS = { plan = "join", sorted = "kill", killed = "drop" }

---@return RaidNightTourStep?
local function current()
  if not state or state.free or not State.world then
    return nil
  end
  return Tour.STEPS[state.at]
end

-- Whether anyone of the pretend raid sits in the wrong group for the first boss still alive.
---@return boolean
local function needsSorting()
  local plan, index = Current.plan, Current.index
  if not plan or not index then
    return false
  end
  local members = Api.members()
  for number = 1, #plan.bosses do
    local wanted = Groups.wanted(plan, index, number, members)
    if wanted and Groups.misplaced(wanted, members) > 0 then
      return true
    end
  end
  return false
end

-- Steps that have nothing to show on this plan or with these settings are left out.
---@type table<string, fun(): boolean>
local SKIPPED = {
  sort = function()
    return not needsSorting()
  end,
  loot = function()
    return Desk.autoState() ~= "offer"
  end,
}

-- When a step is over, once its button was pressed (or, for a step without one, at once).
---@type table<string, fun(): boolean>
local OVER = {
  sort = function()
    return not Groups.running()
  end,
  loot = function()
    return Desk.autoState() ~= "offer"
  end,
  -- After the click the desk says when it is done. With /rn auto it never does, so the loot being left alone for
  -- a while is the sign.
  rolls = function()
    local auto = Desk.autoState()
    return Desk.roll == nil and auto ~= "running" and (auto ~= "always" or (state ~= nil and state.quiet == true))
  end,
}

local function advance()
  ---@cast state -? -- only called for a step, and a step needs the state
  repeat
    state.at = state.at + 1
    local step = Tour.STEPS[state.at]
  until not (step and SKIPPED[step.id] and SKIPPED[step.id]())
  state.clicked, state.quiet = false, false
  Events.emit("tour")
end

-- The pretend raid rolls for the roll that is going on, a moment after it started. A roll anyone may join does not
-- end by itself, so the tour ends it, as the leader would.
local function rollNow()
  local step = current()
  local roll = Desk.roll
  if state then
    state.rolling = nil
  end
  if not step or step.id ~= "rolls" or not roll then
    return
  end
  TestMode.run("rolls")
  if Desk.roll == roll then
    Desk.finishNow()
  end
end

---@type fun()
local check

local function nothingHappened()
  if state then
    state.quiet = true
    check()
  end
end

-- What the step about the rolls keeps going: the pretend raid's rolls, and the wait for the loot to be left alone.
---@param tour RaidNightTourState
local function keepRolling(tour)
  if Desk.roll and tour.rolling ~= Desk.roll then
    tour.rolling = Desk.roll
    Scheduler.debounce("tour-rolls", Tour.ROLL_SECONDS, rollNow)
  end
  if not tour.quiet then
    Scheduler.debounce("tour-quiet", Tour.QUIET_SECONDS, nothingHappened)
  end
end

-- Moves the tour on when its step is over. Called whenever something changed.
check = function()
  local step = current()
  if not step or not state then
    return
  end
  if step.id == "rolls" then
    keepRolling(state)
  end
  if step.next or step.final or (step.target and not state.clicked) then
    return
  end
  local over = OVER[step.id]
  if not over or over() then
    advance()
    check()
  end
end

-- What the window shows of the tour, or nil outside test mode.
---@return RaidNightTourGuide?
function TestMode.tour()
  if not State.world or not state then
    return nil
  end
  return Tour.guide(state.at, state.free)
end

-- The guide's own button: plays what the game would do next, and moves on.
function TestMode.tourNext()
  local step = current()
  if not step or not step.next then
    return
  end
  local plays = PLAYS[step.id]
  if plays then
    TestMode.run(plays)
  end
  advance()
  check()
end

-- The window carried out an action (`type` of the action): the step that asked for it can end.
---@param action string
function TestMode.acted(action)
  local step = current()
  if step and state and step.target == action then
    state.clicked = true
    check()
  end
end

-- Leaves the steps and lets the player try things in any order.
function TestMode.explore()
  if state and State.world then
    state.free = true
    Scheduler.cancel("tour-rolls")
    Scheduler.cancel("tour-quiet")
    Events.emit("tour")
  end
end

-- Starts the test and its tour again from the first step.
function TestMode.restartTour()
  if State.world then
    state = nil
    TestMode.reset()
  end
end

-- A pretend raid was just built: the tour starts at its first step. A player who was exploring goes on exploring.
function Tour.begin()
  state = { at = 1, free = state ~= nil and state.free, clicked = false }
  Scheduler.cancel("tour-rolls")
  Scheduler.cancel("tour-quiet")
  Events.emit("tour")
end

-- The pretend raid is gone. With `forget`, so is whether the player was exploring.
---@param forget boolean?
function Tour.halt(forget)
  Scheduler.cancel("tour-rolls")
  Scheduler.cancel("tour-quiet")
  if forget then
    state = nil
  end
end

function Tour.init()
  Events.subscribe("roster", check)
  Events.subscribe("loot", check)
  Events.subscribe("session", check)
end
