local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors
local night = scenarios.night

describe("Window.frame", function()
  ---@return table close the window's red button
  local function closeButton()
    for _, object in ipairs(mock.registry.frames) do
      if object._kind == "Button" and rawget(object, "style") == "close" then
        return object
      end
    end
    error("the window has no close button")
  end

  it("closes with its own button: red, with the cross drawn on it", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("")
    local close = closeButton()
    local Style = ns.module("UI.Window.Style")
    expect({ close:GetWidth(), close:GetHeight() }).toEqual({ Style.BUTTON_HEIGHT, Style.BUTTON_HEIGHT })
    local top = close.halves[1]._set.SetGradient[3]
    expect(top.r > 0.5 and top.g < 0.3).toBe(true)
    local crossed = false
    for _, object in ipairs(mock.registry.frames) do
      local picture = object._kind == "Texture" and object._parent == close and object._set.SetTexture
      crossed = crossed or (picture and picture[1]:find("close.tga", 1, true) ~= nil)
    end
    expect(crossed).toBe(true)
    close:Click()
    expect(RaidNightWindow:IsShown()).toBe(false)
    noErrors()
  end)

  it("is 560 wide", function()
    start()
    SlashCmdList.RAIDNIGHT("")
    expect(RaidNightWindow:GetWidth()).toBe(560)
    noErrors()
  end)

  it("remembers where it was dragged to, by its top left corner", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("")
    RaidNightWindow:GetScript("OnDragStop")(RaidNightWindow)
    -- the mock's screen is 1365 by 768: the window starts 120 below the middle of its top
    expect(ns.module("Core.Store").setting("position")).toEqual({ "TOPLEFT", "BOTTOMLEFT", 402.5, 648 })
    expect({ RaidNightWindow:GetPoint() }).toEqual({ "TOPLEFT", rawget(_G, "UIParent"), "BOTTOMLEFT", 402.5, 648 })
    noErrors()
  end)

  it("hangs by its top left corner wherever an older version saved it, so it grows downwards", function()
    local ns = start()
    ns.module("Core.Store").set("position", { "CENTER", "CENTER", 0, 0 })
    local saved = RaidNightDB
    mock.install()
    RaidNightDB = saved
    mock.loadToc("", "RaidNight")
    SlashCmdList.RAIDNIGHT("")
    local point, _, toPoint, left, top = RaidNightWindow:GetPoint()
    expect({ point, toPoint, left }).toEqual({ "TOPLEFT", "BOTTOMLEFT", 402.5 })
    expect(top > 384).toBe(true)
    noErrors()
  end)

  it("closes on Escape like the game's own windows", function()
    start()
    SlashCmdList.RAIDNIGHT("")
    expect(rawget(_G, "UISpecialFrames")).toEqual({ "RaidNightWindow" })
    noErrors()
  end)

  it("says under its title which plan is in use and which boss is next", function()
    start()
    SlashCmdList.RAIDNIGHT("")
    expect(mock.shows("Raid Night")).toBe(true)
    expect(mock.texts("No plan")).toEqual({ "No plan" })
    night().module("UI.Window").show("raid")
    expect(mock.texts("The Barrow Deeps")).toEqual({ "The Barrow Deeps \194\183 Chillhowl" })
    noErrors()
  end)

  it("is as high as what it shows, and never higher than it may be", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("")
    local Frame, Style = ns.module("UI.Window.Frame"), ns.module("UI.Window.Style")
    local empty = RaidNightWindow:GetHeight()
    expect(empty < 280).toBe(true)
    ns.module("UI.Window").showImport()
    expect(RaidNightWindow:GetHeight()).toBe(Style.HEADER + Style.PANEL_HEIGHT + Style.PAD)
    Frame.fit(5000)
    expect(RaidNightWindow:GetHeight()).toBe(Style.MAX_HEIGHT)
    noErrors()
  end)
end)
