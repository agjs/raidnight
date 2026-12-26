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
end)
