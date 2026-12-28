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

describe("the Test tab", function()
  it("is there only in test mode, and the window says so in its title", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("")
    expect(mock.hasButton("Test")).toBe(false)
    SlashCmdList.RAIDNIGHT("test")
    expect(mock.hasButton("Leave test mode")).toBe(true)
    local title
    for _, object in ipairs(mock.registry.frames) do
      title = title
        or (object._kind == "FontString" and tostring(rawget(object, "_text")):find("^Raid Night") and object)
    end
    expect(title:GetText()).toBe("Raid Night: test mode")
    mock.click("Leave test mode")
    expect(title:GetText()).toBe("Raid Night")
    expect(mock.hasButton("Test")).toBe(false)
    expect(mock.hasButton("Paste the raid plan")).toBe(true)
    expect(ns.module("Features.TestMode").on()).toBe(false)
    noErrors()
  end)
end)
