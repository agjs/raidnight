-- Test mode's tour: the steps of a raid night a first-time player is walked through, one sentence each. Pure.
--
-- A step ends in one of three ways. With `next`, the game would do the next thing (players join, a boss dies), so
-- the guide's own button does it. With `target`, the player does it, by the real button in the window: `target`
-- is that button's action. With neither, the step waits for what is going on to finish.
---@alias RaidNightTourTab "raid"|"loot"|"report"

---@class RaidNightTourStep
---@field id string
---@field tab RaidNightTourTab the tab the step is about
---@field text string one sentence that fits one line of the window
---@field next string? what the guide's button says
---@field target string? the action of the button to press in the window
---@field final boolean? the last step

-- What the window shows of the tour.
---@class RaidNightTourGuide
---@field free boolean the player explores on their own: no steps
---@field text string
---@field step integer?
---@field of integer?
---@field tab RaidNightTourTab?
---@field next string?
---@field target string?
---@field final boolean?

local _, ns = ...
---@class FeaturesTestModeTour
---@field STEPS RaidNightTourStep[]
---@field FREE_TEXT string
---@field ROLL_SECONDS number
---@field QUIET_SECONDS number
local Tour = ns.module("Features.TestMode.Tour")

-- How long the pretend raid takes to roll, so that a roll can be seen before it ends.
Tour.ROLL_SECONDS = 1.5
-- With every loot handed out by itself (/rn auto), the hand-out is over when nothing happened to the loot for this
-- long: longer than the desk waits for an item to leave the loot window.
Tour.QUIET_SECONDS = 10

Tour.FREE_TEXT = "Try any step on the Test tab. The other tabs work as on a raid night."

Tour.STEPS = {
  {
    id = "plan",
    tab = "raid",
    text = "This is your raid, with players still missing.",
    next = "Next: they join",
  },
  {
    id = "sort",
    tab = "raid",
    text = "Everyone is here, but in the wrong groups. Press Sort the groups.",
    target = "sort",
  },
  {
    id = "sorted",
    tab = "raid",
    text = "The groups now match the plan: the raid is ready.",
    next = "Next: the boss dies",
  },
  {
    id = "killed",
    tab = "raid",
    text = "The boss is down: the plan shows the next one.",
    next = "Next: its loot drops",
  },
  {
    id = "loot",
    tab = "loot",
    text = "Each item shows who reserved it. Press Hand out this loot.",
    target = "handOut",
  },
  { id = "rolls", tab = "loot", text = "The raid rolls by itself here, and a tie is rolled again." },
  {
    id = "given",
    tab = "loot",
    text = "Reserves went by roll, the held item without one.",
    next = "Next: the report",
  },
  {
    id = "report",
    tab = "report",
    text = "The night was recorded by itself. Press Copy the report.",
    target = "export",
  },
  {
    id = "copy",
    tab = "report",
    text = "After a real night this text goes on the raid's page. Press Done.",
    target = "closeText",
  },
  { id = "end", tab = "report", text = "That was a raid night. Leave, or explore it freely.", final = true },
}

-- What the window shows at step `at`, or while the player explores freely.
---@param at integer
---@param free boolean
---@return RaidNightTourGuide
function Tour.guide(at, free)
  if free then
    return { free = true, text = Tour.FREE_TEXT }
  end
  local step = Tour.STEPS[at] or Tour.STEPS[#Tour.STEPS]
  return {
    free = false,
    text = step.text,
    step = math.min(at, #Tour.STEPS),
    of = #Tour.STEPS,
    tab = step.tab,
    next = step.next,
    target = step.target,
    final = step.final == true,
  }
end
