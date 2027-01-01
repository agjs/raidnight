-- The tour of test mode, walked from its first step to its last the way a first-time player would: by pressing
-- what the guide asks for and nothing else. Nothing of it may reach the game, and the saved data must be exactly
-- what it was.
local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors
local printed = scenarios.printed
local copy = scenarios.copy
local reachedTheGame = scenarios.reachedTheGame
local followTour = scenarios.followTour

-- The guide's sentence as the window shows it, and how much room the window gives it.
---@param text string
---@return number wide how wide the sentence is
---@return number room how wide it may be
local function sentence(text)
  for _, object in ipairs(mock.registry.frames) do
    if object._kind == "FontString" and rawget(object, "_text") == text and object._parent._shown then
      local _, _, _, left = object:GetPoint(1)
      local _, _, _, right = object:GetPoint(2)
      return object:GetUnboundedStringWidth(), right - left
    end
  end
  error("the guide does not show: " .. text)
end

-- Walks the tour to its end. Returns the steps it stood at, and what the window asked the player to press at each.
---@param ns table
---@return integer[] steps
---@return string[] asked
local function walk(ns)
  local TestMode = ns.module("Features.TestMode")
  local steps, asked = {}, {}
  for _ = 1, 20 do
    local tour = TestMode.tour()
    steps[#steps + 1] = tour.step
    expect(RaidNightWindow:IsShown()).toBe(true)
    expect(mock.shows("Test: step " .. tour.step .. " of " .. tour.of)).toBe(true)
    expect(mock.shows("Nothing reaches the game.")).toBe(true)
    local wide, room = sentence(tour.text)
    expect(wide <= room).toBe(true) -- one line, not cut short
    expect(mock.squeezedTexts()).toEqual({}) -- every text has the height its font needs
    local marked = mock.marked()
    asked[#asked + 1] = tour.next or (marked[1] and marked[1].label:GetText()) or "nothing"
    expect(#marked).toBe(tour.target and 1 or 0)
    expect(mock.hasButton("Next")).toBe(tour.next ~= nil)
    if not followTour(ns) then
      break
    end
  end
  return steps, asked
end

describe("the tour of test mode", function()
  it("walks a whole raid night by what the guide asks for, and reaches nothing in the game", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    local before = copy(RaidNightDB)
    SlashCmdList.RAIDNIGHT("")
    mock.click("Try it with a pretend raid")
    local steps, asked = walk(ns)
    -- step 6 only waits for the rolls, so walking never stops at it
    expect(steps).toEqual({ 1, 2, 3, 4, 5, 7, 8, 9, 10 })
    expect(asked).toEqual({
      "Next: they join",
      "Sort the groups",
      "Next: the boss dies",
      "Next: its loot drops",
      "Hand out this loot",
      "Next: the report",
      "Copy the report",
      "Done",
      "nothing",
    })
    -- what a raid night does, the tour did: on the pretend raid
    expect(printed("[Test]|r Petra Lindqvist and Garrick Vole join the raid.")).toBe(true)
    expect(printed("The groups are as planned.")).toBe(true)
    expect(printed("tied on 95")).toBe(true)
    expect(printed("[Test]|r Maren Duskwillow gets ")).toBe(true)
    local session = ns.module("Core.Store").session()
    expect(#session.pulls).toBe(1)
    expect({ session.loot[1].how, session.loot[2].how, session.loot[3].how }).toEqual({ "reserve", "held", "roll" })
    expect(mock.shows("That was a raid night. Leave, or explore it freely.")).toBe(true)

    expect(reachedTheGame()).toBe(0)
    expect(RaidNightDB).toEqual(before)
    mock.click("Leave test mode")
    expect(ns.module("Features.TestMode").on()).toBe(false)
    expect(mock.shows("Nothing reaches the game.")).toBe(false)
    mock.click("Raid")
    expect(mock.hasButton("Try it with a pretend raid")).toBe(true)
    expect(reachedTheGame()).toBe(0)
    expect(RaidNightDB).toEqual(before)
    expect(ns.module("Core.Store").db).toBe(RaidNightDB)
    noErrors()
  end)

  it("marks every line it prints in the player's chat as a test", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    SlashCmdList.RAIDNIGHT("test")
    local first = #mock.registry.printed
    walk(ns)
    local marked, plain = 0, {}
    for index = first + 1, #mock.registry.printed do
      local line = mock.registry.printed[index]
      if line:find("[Test]", 1, true) then
        marked = marked + 1
      elseif line:find("Raid chat", 1, true) or line:find(" gets ", 1, true) or line:find(" moves to ", 1, true) then
        plain[#plain + 1] = line -- something the raid would have seen, without the mark
      end
    end
    expect(marked > 10).toBe(true)
    expect(plain).toEqual({})
    expect(reachedTheGame()).toBe(0)
    noErrors()
  end)

  it("starts with /rn test as well, on the player's own plan, and leaves that plan as it was", function()
    local ns = start({ members = {}, name = "Brakk Stonehollow" })
    scenarios.pastePlan(ns)
    local before = copy(RaidNightDB)
    SlashCmdList.RAIDNIGHT("test")
    local steps = walk(ns)
    expect(steps[1]).toBe(1)
    expect(steps[#steps]).toBe(10)
    expect(RaidNightDB).toEqual(before)
    SlashCmdList.RAIDNIGHT("test")
    expect(ns.module("Features.TestMode").on()).toBe(false)
    expect(ns.module("Features.PlanInUse").plan.raid.id).toBe("raid-1")
    expect(RaidNightDB).toEqual(before)
    expect(reachedTheGame()).toBe(0)
    noErrors()
  end)

  it("can be left for the free Test tab at any step, and started again", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    local before = copy(RaidNightDB)
    SlashCmdList.RAIDNIGHT("test")
    followTour(ns)
    mock.click("Explore freely")
    expect(mock.button("Test").on).toBe(true)
    mock.click("Boss dies")
    expect(mock.shows("Warden of the Stair died: see the Raid tab.")).toBe(true)
    mock.click("Restart the tour")
    expect(mock.shows("Test: step 1 of 10")).toBe(true)
    expect(mock.button("Raid").on).toBe(true)
    expect(ns.module("Core.Store").session()).toBeNil()
    mock.click("Leave test mode")
    expect(reachedTheGame()).toBe(0)
    expect(RaidNightDB).toEqual(before)
    noErrors()
  end)
end)
