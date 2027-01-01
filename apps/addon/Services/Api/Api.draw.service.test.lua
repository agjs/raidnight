local mock = require("wow-mock")

---@param initial table?
---@return ServicesApi
local function start(initial)
  mock.install(initial)
  return mock.loadToc("", "RaidNight").module("Services.Api")
end

---@return table texture
---@return table text
local function regions()
  local frame = CreateFrame("Frame", nil, UIParent)
  return frame:CreateTexture(nil, "ARTWORK"), frame:CreateFontString(nil, "OVERLAY", "GameFontHighlight")
end

describe("drawing through the game", function()
  it("names the addon's pictures where the game looks for them", function()
    local Api = start()
    expect(Api.texturePath("emblem")).toBe("Interface\\AddOns\\RaidNight\\Media\\Textures\\emblem.tga")
  end)

  it("draws a gradient from top to bottom, and a flat colour where the client has none", function()
    local Api = start()
    local texture = regions()
    expect(Api.gradient(texture, { 1, 1, 1 }, { 0, 0, 0, 0.5 })).toBe(true)
    local set = texture._set.SetGradient
    expect(set[1]).toBe("VERTICAL")
    expect(set[2]).toEqual({ r = 0, g = 0, b = 0, a = 0.5 })
    expect(set[3]).toEqual({ r = 1, g = 1, b = 1, a = 1 })
    rawset(_G, "CreateColor", nil)
    expect(Api.gradient(texture, { 1, 1, 1 }, { 0, 0, 0, 0.5 })).toBe(false)
    expect({ unpack(texture._set.SetColorTexture, 1, 4) }).toEqual({ 0.5, 0.5, 0.5, 0.75 })
  end)

  it("makes a line a whole number of pixels, near one unit", function()
    local Api = start()
    expect(Api.lineWidth(UIParent)).toBe(1) -- a client that does not tell the size of the screen
    for high, pixels in pairs({ [768] = 1, [1080] = 1, [1440] = 2, [2160] = 3 }) do
      rawset(_G, "GetPhysicalScreenSize", function()
        return high * 16 / 9, high
      end)
      expect(math.abs(Api.lineWidth(UIParent) * high / 768 - pixels) < 0.0001).toBe(true)
    end
    rawset(_G, "GetPhysicalScreenSize", nil)
  end)

  it("moves a place to the nearest pixel, and leaves it alone when the screen's size is not known", function()
    local Api = start()
    expect(Api.snap(UIParent, 12.4)).toBe(12.4)
    rawset(_G, "GetPhysicalScreenSize", function()
      return 2560, 1536 -- a pixel is half a unit
    end)
    expect({ Api.snap(UIParent, 12.4), Api.snap(UIParent, 12.2), Api.snap(UIParent, -0.6) }).toEqual({ 12.5, 12, -0.5 })
    rawset(_G, "GetPhysicalScreenSize", nil)
  end)

  it("hangs a window a quarter of a pixel past a pixel, and in the same place when asked again", function()
    local Api = start()
    expect(Api.hang(UIParent, 12.4)).toBe(12.4)
    rawset(_G, "GetPhysicalScreenSize", function()
      return 2560, 1536 -- a pixel is half a unit
    end)
    expect(Api.hang(UIParent, 12.4)).toBe(12.625)
    expect(Api.hang(UIParent, 12.625)).toBe(12.625)
    rawset(_G, "GetPhysicalScreenSize", nil)
  end)

  it("falls back to the game's font while the addon's font file is not there", function()
    local Api = start()
    local _, text = regions()
    expect(Api.setFont(text, "Manrope-Bold.ttf", 13)).toBe(false)
    expect(text._set.SetFont[1]).toBe("Fonts\\FRIZQT__.TTF")
    expect(text._set.SetFont[2]).toBe(13)
    expect(Api.setFont(text, "Manrope-Bold.ttf", 20)).toBe(false)
    expect(text._set.SetFont[2]).toBe(20)
  end)

  it("uses the addon's font once its file is there", function()
    local Api = start({ fonts = { ["Manrope-Bold.ttf"] = true } })
    local _, text = regions()
    expect(Api.setFont(text, "Manrope-Bold.ttf", 13)).toBe(true)
    expect(text._set.SetFont[1]).toBe("Interface\\AddOns\\RaidNight\\Media\\Fonts\\Manrope-Bold.ttf")
    expect(Api.setFont(text, "Manrope-Medium.ttf", 13)).toBe(false)
  end)

  it("says where the mouse is, seen from the minimap", function()
    local Api = start({ cursor = { 1275, 778 } })
    local minimap = assert(Api.minimap())
    expect(math.floor(Api.cursorAngle(minimap) + 0.5)).toBe(90)
    rawset(_G, "Minimap", nil)
    expect(Api.minimap()).toBeNil()
  end)

  it("shows a tooltip of plain lines", function()
    local Api = start()
    Api.showLinesTooltip(UIParent, { "Raid Night", "Click: open or close the window" })
    expect(rawget(GameTooltip, "_text")).toBe("Raid Night")
    expect(rawget(GameTooltip, "_lines")).toEqual({ "Click: open or close the window" })
    expect(mock.registry.errors).toEqual({})
  end)
end)
