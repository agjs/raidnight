local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

describe("Window.tabs", function()
  it("shows the view of the tab that was clicked", function()
    start()
    SlashCmdList.RAIDNIGHT("")
    mock.click("Report")
    expect(mock.hasButton("Paste the raid plan")).toBe(false)
    mock.click("Raid")
    expect(mock.hasButton("Paste the raid plan")).toBe(true)
    noErrors()
  end)

  it("leaves the text box when a tab is clicked", function()
    local ns = start()
    ns.module("UI.Window").showImport()
    mock.click("Loot")
    expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
    noErrors()
  end)

  it("lights the tab in use and lets it run into the view, and lights a tab up under the mouse", function()
    start()
    SlashCmdList.RAIDNIGHT("")
    local raid, loot = mock.button("Raid"), mock.button("Loot")
    expect({ raid.on, loot.on }).toEqual({ true, false })
    expect(raid:GetHeight() > loot:GetHeight()).toBe(true) -- the one in use reaches over the line under the tabs
    expect(raid.label._set.SetTextColor[2] > loot.label._set.SetTextColor[2]).toBe(true)
    loot:GetScript("OnEnter")(loot)
    expect(loot.glow:IsShown()).toBe(true)
    loot:GetScript("OnLeave")(loot)
    expect(loot.glow:IsShown()).toBe(false)
    loot:Click()
    expect({ raid.on, loot.on }).toEqual({ false, true })
    noErrors()
  end)

  it("gives a leader five boxed tabs of one width, each with its picture", function()
    scenarios.night().module("UI.Window").show("raid")
    local widths = {}
    for _, name in ipairs({ "Raid", "Invites", "Loot", "Report", "Leader" }) do
      local tab = mock.button(name)
      widths[#widths + 1] = tab:GetWidth()
      expect(tab.icon:IsShown()).toBe(true)
      expect(tab.icon._set.SetTexture[1]).toContain("tab-" .. name:lower() .. ".tga")
    end
    expect(widths).toEqual({ 102, 102, 102, 102, 102 })
    noErrors()
  end)

  it("gives a player without lead three tabs, and takes a leader's tab away with the lead", function()
    local ns = start({ members = scenarios.group(), leader = false, name = "Quill Greymantle" })
    scenarios.pastePlan(ns)
    ns.module("UI.Window").show("raid")
    expect(mock.hasButton("Invites")).toBe(false)
    expect(mock.hasButton("Leader")).toBe(false)
    expect(mock.hasButton("Report")).toBe(true)
    mock.state.leader = true
    ns.module("UI.Window").show("leader")
    expect(mock.button("Leader").on).toBe(true)
    mock.state.leader = false
    ns.module("UI.Window").refresh()
    expect(mock.hasButton("Leader")).toBe(false)
    expect(mock.button("Raid").on).toBe(true)
    noErrors()
  end)

  it("counts on a plaque who is missing and what waits to be handed out", function()
    local ns = scenarios.night()
    table.remove(mock.state.members, 4)
    mock.fire("GROUP_ROSTER_UPDATE")
    ns.module("UI.Window").show("raid")
    local invites, loot = mock.button("Invites"), mock.button("Loot")
    expect(invites.pill:IsShown()).toBe(true)
    expect(invites.pill.label:GetText()).toBe("1")
    expect(loot.pill:IsShown()).toBe(false)
    noErrors()
  end)

  it("draws the tab in use with sides of whole pixels that end on the brass line under the tabs", function()
    scenarios.night().module("UI.Window").show("raid")
    rawset(_G, "GetPhysicalScreenSize", function()
      return 1920, 1080
    end)
    RaidNightWindow:Hide()
    SlashCmdList.RAIDNIGHT("")
    rawset(_G, "GetPhysicalScreenSize", nil)
    local pixel = 768 / 1080
    -- how far inside its tab a rectangle is, in pixels: left, right, bottom
    ---@param texture table
    ---@return number[]
    local function insets(texture)
      local _, _, _, left = texture:GetPoint(1)
      local _, _, _, right, bottom = texture:GetPoint(2)
      return { left / pixel, -right / pixel, bottom / pixel }
    end
    local raid, loot = mock.button("Raid"), mock.button("Loot")
    expect(insets(raid.rim)).toEqual({ 0, 0, 2 })
    expect(insets(raid.edge)).toEqual({ 1, 1, 1 })
    expect(insets(raid.fill)).toEqual({ 2, 2, 0 })
    expect(insets(loot.rim)).toEqual({ 0, 0, 0 })
    expect(insets(loot.edge)).toEqual({ 1, 1, 0 })
    expect(insets(loot.fill)).toEqual({ 2, 2, 0 })
    expect(math.abs(raid:GetHeight() - loot:GetHeight() - 2 * pixel) < 0.0001).toBe(true)
    noErrors()
  end)

  it("widens a tab whose count needs the room, and keeps the row inside the window", function()
    local ns = scenarios.night()
    ns.module("UI.Window").show("raid")
    local names = { "Raid", "Invites", "Loot", "Report", "Leader" }
    local tabs = {}
    for index, name in ipairs(names) do
      -- far more than a raid can miss: the count has to be wider than an even share of the row
      tabs[index] = { id = name:lower(), label = name, icon = "tab-" .. name:lower() }
    end
    tabs[2].count = 30000000
    ns.module("UI.Window.Tabs").show(tabs, "raid")
    local invites, last = mock.button("Invites"), mock.button("Leader")
    expect(invites:GetWidth() > 102).toBe(true)
    expect(select(4, invites.pill:GetPoint(1)) + invites.pill:GetWidth() <= invites:GetWidth() - 8).toBe(true)
    expect(mock.button("Raid"):GetWidth()).toBe(last:GetWidth())
    expect(select(4, last:GetPoint(1)) + last:GetWidth() <= ns.module("UI.Window.Style").WIDTH - 13).toBe(true)
    noErrors()
  end)
end)

describe("the Test tab", function()
  it("is there only while a player explores test mode freely", function()
    local ns = start({ members = {} })
    SlashCmdList.RAIDNIGHT("")
    expect(mock.hasButton("Test")).toBe(false)
    SlashCmdList.RAIDNIGHT("test")
    expect(mock.hasButton("Test")).toBe(false) -- the tour comes first
    expect(mock.shows("Test: step 1 of 10")).toBe(true)
    mock.click("Explore freely")
    expect(mock.button("Test").on).toBe(true)
    expect(mock.hasButton("Players join")).toBe(true)
    mock.click("Leave test mode")
    expect(mock.shows("Nothing reaches the game.")).toBe(false)
    expect(mock.hasButton("Test")).toBe(false)
    expect(mock.hasButton("Paste the raid plan")).toBe(true)
    expect(ns.module("Features.TestMode").on()).toBe(false)
    noErrors()
  end)

  it("gets a bright frame around the tab the tour is about, when the player looks at another", function()
    start({ members = {} })
    SlashCmdList.RAIDNIGHT("test")
    local raid = mock.button("Raid")
    expect(raid.ring[1]._set.SetColorTexture[4]).toBe(0)
    mock.click("Report")
    expect(raid.ring[1]._set.SetColorTexture).toEqual({ n = 4, 0.965, 0.933, 0.859, 1 })
    mock.click("Raid")
    expect(raid.ring[1]._set.SetColorTexture[4]).toBe(0)
    noErrors()
  end)
end)
