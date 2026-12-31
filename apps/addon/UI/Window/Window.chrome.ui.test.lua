local mock = require("wow-mock")
local scenarios = require("scenarios")

-- The pictures the addon was told to draw, by their file name, with the texture of the first of each.
---@return table<string, integer> count
---@return table<string, table> first
local function pictures()
  local count, first = {}, {}
  for _, object in ipairs(mock.registry.frames) do
    local set = object._kind == "Texture" and object._set.SetTexture
    local name = set and type(set[1]) == "string" and set[1]:match("Media\\Textures\\([%w-]+)%.tga$")
    if name then
      count[name] = (count[name] or 0) + 1
      -- the minimap button draws the emblem too: the window's own is the one with a size of its own
      first[name] = first[name] or ((name ~= "emblem" or object._width) and object)
    end
  end
  return count, first
end

describe("Window.chrome", function()
  it("frames the window with lines of metal that are rectangles, not a picture", function()
    local ns = scenarios.start()
    SlashCmdList.RAIDNIGHT("")
    local Style = ns.module("UI.Window.Style")
    local rings = {}
    for _, object in ipairs(mock.registry.frames) do
      local point = object._kind == "Texture" and object._parent == RaidNightWindow and object._points[1]
      if point and point.left < 0 and object._set.SetColorTexture then
        rings[#rings + 1] = -point.left
      end
    end
    expect(rings).toEqual({ 7, 6, 4, 3, 1 })
    expect(#Style.RINGS).toBe(5)
    scenarios.noErrors()
  end)

  it("puts a stud on three corners and the emblem over the fourth, above everything a view draws", function()
    scenarios.start()
    SlashCmdList.RAIDNIGHT("")
    local count, first = pictures()
    expect(count.stud).toBe(3)
    expect(count.emblem).toBe(2) -- the window's, and the minimap button's
    local emblem = first.emblem
    expect({ emblem._width, emblem._height }).toEqual({ 76, 76 })
    expect({ emblem:GetPoint(1) }).toEqual({ "TOPLEFT", RaidNightWindow, "TOPLEFT", -18, 18 })
    expect(emblem._parent:GetFrameLevel() > RaidNightWindow:GetFrameLevel() + 10).toBe(true)
    scenarios.noErrors()
  end)

  it("tiles the ground under the views, and fades the bands behind the title and the tabs", function()
    scenarios.start()
    SlashCmdList.RAIDNIGHT("")
    local count, first = pictures()
    expect(count.ground).toBe(1)
    expect(first.ground._set.SetHorizTile).toEqual({ n = 1, true })
    expect(first.ground._set.SetVertTile).toEqual({ n = 1, true })
    local fades = 0
    for _, object in ipairs(mock.registry.frames) do
      if object._kind == "Texture" and object._parent == RaidNightWindow and object._set.SetGradient then
        fades = fades + 1
      end
    end
    expect(fades).toBe(3) -- the ground, the title's band and the tabs' band
    scenarios.noErrors()
  end)
end)
