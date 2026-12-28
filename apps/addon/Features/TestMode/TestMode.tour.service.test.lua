local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors
local printed = scenarios.printed

---@return table TestMode
---@return table ns
local function touring()
  local ns = start({ members = {}, name = "Agjs Tester" })
  local TestMode = ns.module("Features.TestMode")
  TestMode.enter()
  return TestMode, ns
end

describe("the tour of test mode", function()
  it("starts with test mode at its first step, and is gone with it", function()
    local ns = start({ members = {} })
    local TestMode = ns.module("Features.TestMode")
    expect(TestMode.tour()).toBeNil()
    TestMode.enter()
    expect(TestMode.tour().step).toBe(1)
    expect(TestMode.tour().free).toBe(false)
    TestMode.leave()
    expect(TestMode.tour()).toBeNil()
    TestMode.tourNext() -- nothing to move on
    TestMode.explore()
    TestMode.restartTour()
    TestMode.acted("sort")
    expect(TestMode.on()).toBe(false)
    noErrors()
  end)

  it("plays what the game would do with its own button: the players join", function()
    local TestMode = touring()
    TestMode.tourNext()
    expect(TestMode.status().waiting).toBe(0)
    expect(TestMode.tour().step).toBe(2)
    expect(TestMode.tour().target).toBe("sort")
    TestMode.tourNext() -- this step is the player's: the guide's button is not there, and does nothing
    expect(TestMode.tour().step).toBe(2)
    noErrors()
  end)

  it("waits for the player's click, and then for the groups to be sorted", function()
    local TestMode, ns = touring()
    TestMode.tourNext()
    TestMode.acted("share") -- another button: the step stays
    mock.advance(30)
    expect(TestMode.tour().step).toBe(2)
    expect(ns.module("Features.Groups").sort(1)).toBe(true)
    TestMode.acted("sort")
    expect(TestMode.tour().step).toBe(2) -- still sorting
    mock.advance(30)
    expect(printed("The groups are as planned.")).toBe(true)
    expect(TestMode.tour().step).toBe(3)
    noErrors()
  end)

  it("lets the boss die and its loot drop, step by step", function()
    local TestMode, ns = touring()
    for _ = 1, 2 do
      scenarios.followTour(ns)
    end
    expect(TestMode.tour().step).toBe(3)
    TestMode.tourNext()
    expect(#ns.module("Core.Store").session().pulls).toBe(1)
    expect(TestMode.tour().step).toBe(4)
    TestMode.tourNext()
    expect(TestMode.status().loot).toBe(4)
    expect(TestMode.tour().step).toBe(5)
    expect(TestMode.tour().tab).toBe("loot")
    noErrors()
  end)

  it("rolls for the pretend raid while the loot is handed out: a tie, a winner, and the held item", function()
    local TestMode, ns = touring()
    local Desk = ns.module("Features.LootDesk")
    for _ = 1, 4 do
      scenarios.followTour(ns)
    end
    expect(Desk.handOut()).toBe(true)
    TestMode.acted("handOut")
    expect(TestMode.tour().step).toBe(6)
    mock.advance(2)
    expect(Desk.roll.i).toBe(990101)
    expect(#Desk.roll.rolls).toBe(0)
    mock.advance(1.5) -- a moment later the raid has rolled: the first rolls are a tie
    expect(printed("tied on 95")).toBe(true)
    mock.advance(60)
    expect(Desk.roll).toBeNil()
    local loot = ns.module("Core.Store").session().loot
    expect({ loot[1].how, loot[2].how, loot[3].how }).toEqual({ "reserve", "held", "roll" })
    expect(TestMode.status().loot).toBe(1) -- the item for sale stays
    expect(TestMode.tour().step).toBe(7)
    noErrors()
  end)

  it("leaves out the step about sorting for a plan without groups", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    scenarios.pastePlan(ns) -- the fixture's plan has no groups
    local TestMode = ns.module("Features.TestMode")
    TestMode.enter()
    TestMode.tourNext()
    expect(TestMode.tour().step).toBe(3)
    noErrors()
  end)

  it("leaves out the step about the click when every loot is handed out by itself", function()
    local TestMode, ns = touring()
    SlashCmdList.RAIDNIGHT("auto")
    for _ = 1, 3 do
      scenarios.followTour(ns)
    end
    expect(TestMode.tour().step).toBe(4)
    TestMode.tourNext()
    expect(TestMode.tour().step).toBe(6) -- no click to ask for: the hand-out is under way
    mock.advance(4)
    expect(ns.module("Features.LootDesk").roll ~= nil or printed("tied on 95")).toBe(true)
    expect(TestMode.tour().step).toBe(6)
    mock.advance(60)
    expect(#ns.module("Core.Store").session().loot).toBe(3)
    expect(TestMode.tour().step).toBe(7)
    noErrors()
  end)

  it("lets the player explore instead, stops rolling for them, and starts again when asked", function()
    local TestMode, ns = touring()
    local Desk = ns.module("Features.LootDesk")
    for _ = 1, 4 do
      scenarios.followTour(ns)
    end
    Desk.handOut()
    TestMode.acted("handOut")
    mock.advance(2)
    TestMode.explore()
    expect(TestMode.tour()).toEqual({
      free = true,
      text = "Try any step on the Test tab. The other tabs work as on a raid night.",
    })
    mock.advance(5)
    expect(#Desk.roll.rolls).toBe(0) -- the raid rolls only when the player says so now
    TestMode.reset()
    expect(TestMode.tour().free).toBe(true) -- a reset keeps exploring
    TestMode.restartTour()
    expect(TestMode.tour().step).toBe(1)
    expect(TestMode.status().waiting).toBe(2)
    noErrors()
  end)

  it("ends with the report: the copy, the text box closing, and the last step", function()
    local TestMode, ns = touring()
    for _ = 1, 6 do
      scenarios.followTour(ns)
    end
    expect(TestMode.tour().step).toBe(8)
    TestMode.acted("export")
    expect(TestMode.tour().step).toBe(9)
    TestMode.acted("closeText")
    expect(TestMode.tour().step).toBe(10)
    expect(TestMode.tour().final).toBe(true)
    TestMode.tourNext()
    TestMode.acted("export")
    expect(TestMode.tour().step).toBe(10)
    noErrors()
  end)
end)
