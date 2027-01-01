-- Start-up: loading, the commands, saved data across versions and reloads, and pasting a plan.
-- Every scenario ends by checking that the game's error handler saw nothing.
local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local group = scenarios.group
local planText = scenarios.planText
local pastePlan = scenarios.pastePlan
local noErrors = scenarios.noErrors
local printed = scenarios.printed

describe("start-up", function()
  it("loads, greets and registers its commands", function()
    start()
    expect(printed("version 0.4.0 loaded")).toBe(true)
    expect(type(SlashCmdList.RAIDNIGHT)).toBe("function")
    expect(SLASH_RAIDNIGHT2).toBe("/rn")
    noErrors()
  end)

  it("opens and closes its window from the command, with no plan", function()
    start()
    SlashCmdList.RAIDNIGHT("")
    expect(RaidNightWindow:IsShown()).toBe(true)
    expect(mock.hasButton("Paste the raid plan")).toBe(true)
    SlashCmdList.RAIDNIGHT("")
    expect(RaidNightWindow:IsShown()).toBe(false)
    noErrors()
  end)

  it("shows the help for a word it does not know", function()
    start()
    SlashCmdList.RAIDNIGHT("dance")
    expect(printed("/rn plan")).toBe(true)
    noErrors()
  end)

  it("lists what the client offers", function()
    start({ members = group(), masterLooter = true })
    SlashCmdList.RAIDNIGHT("check")
    expect(printed("Your name, as the game gives it")).toBe(true)
    expect(printed("Brakk Stonehollow")).toBe(true)
    expect(printed("you are the master looter")).toBe(true)
    expect(printed("The game's damage meter")).toBe(true)
    noErrors()
  end)

  it("ignores another addon loading", function()
    start()
    local before = #mock.registry.printed
    mock.fire("ADDON_LOADED", "SomethingElse")
    expect(#mock.registry.printed).toBe(before)
  end)

  it("works without saving over data from a newer version, and says so", function()
    mock.install({ members = group() })
    local newer = { schema = 99, sessions = { "from the future" } }
    RaidNightDB = newer
    local ns = mock.loadToc("", "RaidNight")
    expect(printed("from a newer version")).toBe(true)
    pastePlan(ns)
    mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
    mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 1)
    expect(#ns.module("Core.Store").session().pulls).toBe(1)
    expect(RaidNightDB).toBe(newer)
    expect(newer.sessions).toEqual({ "from the future" })
    expect(newer.plan).toBeNil()
    noErrors()
  end)

  it("keeps a plan and a session across a reload", function()
    local ns = start({ members = group() })
    pastePlan(ns)
    mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
    local saved = RaidNightDB
    -- a reload: the same saved table, a fresh addon
    mock.install({ members = group() })
    RaidNightDB = saved
    local again = mock.loadToc("", "RaidNight")
    expect(again.module("Features.PlanInUse").plan.raid.name).toBe("The Barrow Deeps")
    expect(#again.module("Core.Store").session().pulls).toBe(1)
    noErrors()
  end)
end)

describe("pasting a plan", function()
  it("loads a plan from the site and shows the raid", function()
    local ns = start({ members = group() })
    pastePlan(ns)
    expect(ns.module("Features.PlanInUse").plan.raid.name).toBe("The Barrow Deeps")
    expect(printed("Plan for The Barrow Deeps loaded: 5 players.")).toBe(true)
    ns.module("UI.Window").show("leader")
    expect(mock.shows("Send the plan to the raid")).toBe(true)
    expect(mock.button("Send"):IsEnabled()).toBe(true)
    noErrors()
  end)

  it("refuses damaged text and keeps the box open with the reason", function()
    local ns = start()
    local text = planText(ns)
    pastePlan(ns, text:sub(1, #text - 5))
    expect(ns.module("Features.PlanInUse").plan).toBeNil()
    expect(mock.hasButton("Read the plan")).toBe(true)
    noErrors()
  end)

  it("refuses text that is not a plan", function()
    local ns = start()
    pastePlan(ns, ns.module("Core.Codec").pack({ v = 1, kind = "report" }))
    expect(ns.module("Features.PlanInUse").plan).toBeNil()
    noErrors()
  end)
end)
