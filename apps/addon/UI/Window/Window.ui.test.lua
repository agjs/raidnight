local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors
local night = scenarios.night
local shard = scenarios.shard

describe("Window", function()
  it("opens on the tab it is asked for, and stays on it for a name it does not know", function()
    local ns = start()
    local Window = ns.module("UI.Window")
    Window.show("report")
    Window.show("nowhere")
    Window.show("build") -- a name of the views module that is not a tab
    expect(mock.hasButton("Paste the raid plan")).toBe(false)
    expect(mock.button("Report").on).toBe(true)
    noErrors()
  end)

  it("brings a leader to the drops when they arrive", function()
    local ns = night()
    ns.module("UI.Window").show("raid")
    mock.state.loot = { shard }
    mock.fire("LOOT_OPENED", false, false)
    mock.advance(1)
    expect(mock.hasButton("Start the roll")).toBe(true)
    noErrors()
  end)

  it("draws a raid night: the next boss, who is missing by name, and the plan's actions", function()
    local ns = night()
    table.remove(mock.state.members, 4)
    mock.fire("GROUP_ROSTER_UPDATE")
    ns.module("UI.Window").show("raid")
    expect(mock.shows("Chillhowl")).toBe(true)
    expect(mock.texts("of 4 here")).toEqual({ "3 of 4 here" })
    -- once among the missing, and once on the line of their own that a leader skips them on
    expect(mock.texts("Vexa Nightbloom")).toEqual({ "Vexa Nightbloom", "Vexa Nightbloom" })
    expect(mock.hasButton("Invite")).toBe(true)
    expect(mock.hasButton("Skip")).toBe(true)
    expect(mock.hasButton("Send to the raid")).toBe(true)
    noErrors()
  end)

  it("stops inviting a player the leader skipped, and invites them again on a click", function()
    local ns = night()
    table.remove(mock.state.members, 4)
    table.remove(mock.state.members, 3)
    mock.fire("GROUP_ROSTER_UPDATE")
    ns.module("UI.Window").show("raid")
    mock.click("Skip", 1) -- Quill, the first of the two
    expect(mock.shows("1 missing")).toBe(true)
    expect(mock.shows("Skipped")).toBe(true)
    mock.click("Invite", 1) -- the second button with that word is "Invite again"
    expect(mock.registry.invited).toEqual({ "Vexa Nightbloom" })
    mock.click("Invite again")
    expect(mock.shows("2 missing")).toBe(true)
    expect(mock.hasButton("Invite again")).toBe(false)
    noErrors()
  end)

  it("shows a member the same raid without the leader's buttons", function()
    local ns = start({ members = scenarios.group(), leader = false, name = "Quill Greymantle" })
    table.remove(mock.state.members, 4)
    scenarios.pastePlan(ns)
    ns.module("UI.Window").show("raid")
    expect(mock.texts("Vexa Nightbloom")).toEqual({ "Vexa Nightbloom" })
    expect(mock.hasButton("Invite")).toBe(false)
    expect(mock.hasButton("Send to the raid")).toBe(false)
    expect(mock.hasButton("Paste a newer plan")).toBe(true)
    noErrors()
  end)

  it("opens on the tab a step of the tour is about, and keeps the text box a step opened", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    SlashCmdList.RAIDNIGHT("test")
    expect(RaidNightWindow:IsShown()).toBe(true)
    expect(mock.button("Raid").on).toBe(true)
    for _ = 1, 4 do
      scenarios.followTour(ns)
    end
    expect(mock.button("Loot").on).toBe(true) -- the loot dropped
    for _ = 1, 3 do
      scenarios.followTour(ns)
    end
    expect(ns.module("Features.TestMode").tour().step).toBe(9)
    expect(mock.button("Report").on).toBe(true)
    expect(ns.module("UI.Window.TextPanel").mode()).toBe("export")
    expect(mock.marked()[1].label:GetText()).toBe("Done")
    noErrors()
  end)

  it("stays closed when the player closed it, while the tour moves on by itself", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    SlashCmdList.RAIDNIGHT("test")
    for _ = 1, 4 do
      scenarios.followTour(ns)
    end
    mock.marked()[1]:Click() -- Hand out this loot: the next step waits for the rolls
    RaidNightWindow:Hide()
    mock.advance(60)
    expect(ns.module("Features.TestMode").tour().step).toBe(7)
    expect(RaidNightWindow:IsShown()).toBe(false)
    SlashCmdList.RAIDNIGHT("")
    expect(mock.button("Loot").on).toBe(true)
    expect(mock.hasButton("Next: the report")).toBe(true)
    noErrors()
  end)
end)
