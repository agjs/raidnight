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

  it("draws a leader's raid night: the groups and how many are here, and nothing about who is missing", function()
    local ns = night()
    table.remove(mock.state.members, 4)
    mock.fire("GROUP_ROSTER_UPDATE")
    ns.module("UI.Window").show("raid")
    expect(mock.texts("of 4 here")).toEqual({ "3 of 4 here" })
    expect(mock.shows("1 missing")).toBe(true)
    expect(mock.shows("GROUP 1")).toBe(true)
    expect(#mock.texts("Vexa Nightbloom")).toBe(0)
    expect(mock.hasButton("Invite")).toBe(true) -- the tab; the list is behind it
    expect(mock.hasButton("Skip")).toBe(false)
    expect(mock.hasButton("Paste a newer plan")).toBe(false)
    noErrors()
  end)

  it("stops inviting a player the leader skipped, and invites them again on a click", function()
    local ns = night()
    table.remove(mock.state.members, 4)
    table.remove(mock.state.members, 3)
    mock.fire("GROUP_ROSTER_UPDATE")
    ns.module("UI.Window").show("invites")
    expect(mock.shows("Not here yet \194\183 2")).toBe(true)
    mock.click("Skip", 1) -- Quill, the first of the two
    expect(mock.shows("Not here yet \194\183 1")).toBe(true)
    expect(mock.shows("Skipped \194\183 1")).toBe(true)
    mock.click("Invite all 1")
    expect(mock.registry.invited).toEqual({ "Vexa Nightbloom" })
    mock.click("Invite again")
    expect(mock.shows("Not here yet \194\183 2")).toBe(true)
    expect(mock.hasButton("Invite again")).toBe(false)
    noErrors()
  end)

  it("keeps the skip list through a reload", function()
    local ns = night()
    table.remove(mock.state.members, 4)
    mock.fire("GROUP_ROSTER_UPDATE")
    ns.module("UI.Window").show("invites")
    mock.click("Skip")
    local saved, members = RaidNightDB, mock.state.members
    mock.install({ members = members })
    RaidNightDB = saved
    mock.loadToc("", "RaidNight").module("UI.Window").show("invites")
    expect(mock.shows("Skipped \194\183 1")).toBe(true)
    expect(mock.hasButton("Invite all")).toBe(false)
    noErrors()
  end)

  it("shows a member their own night: their reserves, the groups as they are, and no leader's buttons", function()
    local ns = start({ members = scenarios.group(), leader = false, name = "Quill Greymantle" })
    table.remove(mock.state.members, 4)
    scenarios.pastePlan(ns)
    ns.module("UI.Window").show("raid")
    expect(mock.shows("QUILL \194\183 RANGED")).toBe(true)
    expect(mock.shows("Your reserves")).toBe(true)
    expect(mock.shows("Shard of the Scale")).toBe(true)
    expect(mock.shows("As they are in the raid right now")).toBe(true)
    expect(mock.texts("You")).toEqual({ "Your reserves", "You" })
    expect(mock.hasButton("Invites")).toBe(false)
    expect(mock.hasButton("Sort the groups")).toBe(false)
    expect(mock.hasButton("Paste a newer plan")).toBe(false)
    noErrors()
  end)

  it("redraws a member's groups when the raid's groups change", function()
    local ns = start({ members = scenarios.group(), leader = false, name = "Quill Greymantle" })
    scenarios.pastePlan(ns)
    ns.module("UI.Window").show("raid")
    expect(mock.shows("GROUP 2")).toBe(false)
    mock.state.members[4].group = 2
    mock.fire("GROUP_ROSTER_UPDATE")
    mock.advance(1)
    expect(mock.shows("GROUP 2")).toBe(true)
    noErrors()
  end)

  it("shows the game's tooltip for a reserved item under the mouse", function()
    local ns = start({ members = scenarios.group(), leader = false, name = "Quill Greymantle" })
    scenarios.pastePlan(ns)
    ns.module("UI.Window").show("raid")
    ---@type any
    local row
    for _, object in ipairs(mock.registry.frames) do
      row = row or (object._kind == "Frame" and rawget(object, "link") == "item:17064" and object)
    end
    row:GetScript("OnEnter")(row)
    expect(row.glow:IsShown()).toBe(true)
    expect(GameTooltip._set.SetHyperlink[1]).toBe("item:17064")
    row:GetScript("OnLeave")(row)
    expect(row.glow:IsShown()).toBe(false)
    noErrors()
  end)

  it("holds the plan's buttons and the desk's switches on the Leader tab", function()
    local ns = night()
    local Store = ns.module("Core.Store")
    ns.module("UI.Window").show("leader")
    expect(mock.shows("Only you and your assistants see this tab")).toBe(true)
    expect(mock.shows("The Barrow Deeps")).toBe(true)
    expect(mock.hasButton("Paste a newer plan")).toBe(true)
    expect(Store.setting("rollWarning")).toBe(true)
    mock.click("Off", 2) -- Raid warning when a roll starts
    expect(Store.setting("rollWarning")).toBe(false)
    mock.click("On", 1) -- Hand out by itself
    expect(Store.setting("autoLoot")).toBe(true)
    mock.click("Send")
    expect(scenarios.printed("Sending the plan to the raid.")).toBe(true)
    mock.click("Paste a newer plan")
    expect(ns.module("UI.Window.TextPanel").mode()).toBe("import")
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
