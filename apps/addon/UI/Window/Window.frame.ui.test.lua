local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

describe("Window.frame", function()
  it("closes with its own button", function()
    start()
    SlashCmdList.RAIDNIGHT("")
    for _, object in ipairs(mock.registry.frames) do
      local label = object._kind == "Button" and rawget(object, "label")
      if label and rawget(label, "_text") == "x" then
        object:Click()
      end
    end
    expect(RaidNightWindow:IsShown()).toBe(false)
    noErrors()
  end)

  it("remembers where it was dragged to", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("")
    RaidNightWindow:GetScript("OnDragStop")(RaidNightWindow)
    expect(ns.module("Core.Store").setting("position")).toEqual({ "CENTER", "CENTER", 0, 0 })
    noErrors()
  end)

  it("closes on Escape like the game's own windows", function()
    start()
    SlashCmdList.RAIDNIGHT("")
    expect(rawget(_G, "UISpecialFrames")).toEqual({ "RaidNightWindow" })
    noErrors()
  end)
end)
