local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

describe("Window.textpanel", function()
  it("closes on Escape in the text box", function()
    local ns = start()
    ns.module("UI.Window").showImport()
    local box = assert(mock.first("EditBox"))
    box:GetScript("OnEscapePressed")(box)
    expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
    noErrors()
  end)

  it("closes with Cancel and shows the view again", function()
    local ns = start()
    ns.module("UI.Window").showImport()
    mock.click("Cancel")
    expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
    expect(mock.hasButton("Paste the raid plan")).toBe(true)
    noErrors()
  end)
end)
