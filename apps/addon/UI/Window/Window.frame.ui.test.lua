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

  -- Whether an object is on screen in the addon's window.
  ---@param object table|false|nil
  ---@return boolean
  local function inWindow(object)
    while object and object ~= RaidNightWindow do
      if object._shown == false then
        return false
      end
      object = object._parent
    end
    return object == RaidNightWindow
  end

  -- The places and sizes of an object that have to be whole pixels. The words and the pictures need not be.
  ---@param object table
  ---@return table<string, number>
  local function measures(object)
    local found = {}
    local framed = object._kind == "Frame" or object._kind == "Button" or object._kind == "ScrollFrame"
    if not framed and (object._kind ~= "Texture" or object._set.SetTexture) then
      return found
    end
    for _, point in ipairs(object._points) do
      found[point.point .. " across"], found[point.point .. " down"] = point.left, point.top
    end
    if framed and #object._points == 1 then
      found.width, found.height = object._width, object._height
    end
    return found
  end

  -- What is not on whole pixels in the window as it is now, and how many measures were looked at. The window itself
  -- hangs a quarter of a pixel further, and everything in it with it.
  ---@param pixel number
  ---@param off string[] gets a line for each
  ---@return integer
  local function look(pixel, off)
    local seen = 0
    for _, object in ipairs(mock.registry.frames) do
      for what, value in pairs(inWindow(object) and measures(object) or {}) do
        local hangs = object == RaidNightWindow and what:find("LEFT", 1, true)
        local pixels = value / pixel - (hangs and 0.25 or 0)
        seen = seen + 1
        if math.abs(pixels - math.floor(pixels + 0.5)) > 0.001 then
          off[#off + 1] = object._kind .. " " .. what .. " " .. pixels
        end
      end
    end
    return seen
  end

  -- Between two pixels the game may round a border and what it surrounds to the same one: that side is then gone.
  it("puts every frame, button and border on whole pixels, whatever the screen", function()
    local off, seen = {}, 0
    for _, high in ipairs({ 1080, 1440, 1353 * 0.64 }) do -- the last: a game in a window, its interface made smaller
      rawset(_G, "GetPhysicalScreenSize", function()
        return high * 16 / 9, high
      end)
      local ns = night()
      mock.state.members = { mock.state.members[1] }
      for _, tab in ipairs({ "raid", "invites", "loot", "report", "leader" }) do
        ns.module("UI.Window").show(tab)
        seen = seen + look(768 / high, off)
      end
      rawset(_G, "GetPhysicalScreenSize", nil)
    end
    expect(table.concat(off, "\n")).toBe("")
    expect(seen > 1000).toBe(true)
    noErrors()
  end)

  -- The scrolled part once was half a pixel narrower than the panels in it, and their right border was cut off.
  it("shows the panels up to their right border, whatever the screen", function()
    for _, high in ipairs({ 1080, 1440, 1353 * 0.64, 1200 * 0.71 }) do
      rawset(_G, "GetPhysicalScreenSize", function()
        return high * 16 / 9, high
      end)
      local ns = night()
      ns.module("UI.Window").show("raid")
      local Api, Style = ns.module("Services.Api"), ns.module("UI.Window.Style")
      local scroll = assert(mock.first("ScrollFrame"))
      local room = RaidNightWindow:GetWidth()
      for _, point in ipairs(scroll._points) do
        room = room - math.abs(point.left)
      end
      expect(math.abs(room - Api.snap(scroll, Style.INNER)) < 0.0001).toBe(true)
      rawset(_G, "GetPhysicalScreenSize", nil)
    end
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
