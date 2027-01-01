local mock = require("wow-mock")
local scenarios = require("scenarios")

---@return table Blocks
local function open()
  local ns = scenarios.start()
  SlashCmdList.RAIDNIGHT("")
  return ns.module("UI.Window.Blocks")
end

-- The roll row on screen that shows `text`.
---@param text string
---@return table row
local function rowOf(text)
  for _, object in ipairs(mock.registry.frames) do
    local words = object._kind == "FontString" and object._parent._shown and rawget(object, "_text")
    if words and tostring(words):find(text, 1, true) and rawget(object._parent, "track") ~= nil then
      return object._parent
    end
  end
  error("no roll row shows " .. text)
end

---@param rows table[]
---@return table[] blocks
local function card(rows)
  return { { kind = "panel", lit = true, rows = rows } }
end

---@param overrides table?
---@return table block
local function rank(overrides)
  local block = {
    kind = "rank",
    place = "1",
    tile = "ROGUE",
    parts = { { text = "Vexa", class = "ROGUE" } },
    value = "71",
    share = 0.71,
  }
  for key, value in pairs(overrides or {}) do
    block[key] = value
  end
  return block
end

describe("Window.roll", function()
  it("says how long the roll runs over a thin bar that empties", function()
    local Blocks = open()
    Blocks.draw(card({ { kind = "timer", text = "Rolling \194\183 15 s left", share = 0.5 } }), 400)
    local row = rowOf("15 s left")
    expect(row.track:IsShown()).toBe(true)
    expect(row.fill:IsShown()).toBe(true)
    expect(row.fill:GetWidth()).toBe(row.track:GetWidth() / 2)
    expect(row.track:GetHeight()).toBe(4)
    Blocks.draw(card({ { kind = "timer", text = "Rolling \194\183 0 s left", share = 0 } }), 400)
    expect(rowOf("0 s left").fill:IsShown()).toBe(false)
    scenarios.noErrors()
  end)

  it("draws every bar and tile in whole pixels, so that all of them are equally thick", function()
    rawset(_G, "GetPhysicalScreenSize", function()
      return 2560, 1440
    end)
    local ns = scenarios.start()
    SlashCmdList.RAIDNIGHT("")
    ns.module("UI.Window.Blocks").draw(card({ rank({ share = 0 }) }), 400)
    local row = rowOf("Vexa")
    local pixel = 768 / 1440 / row:GetEffectiveScale()
    rawset(_G, "GetPhysicalScreenSize", nil)
    for _, size in ipairs({ row.track:GetHeight(), row.tile:GetHeight(), row.pills[1]:GetHeight() }) do
      local pixels = size / pixel
      expect(math.abs(pixels - math.floor(pixels + 0.5)) < 0.0001).toBe(true)
    end
    scenarios.noErrors()
  end)

  it("heads a tier in capitals, with a quiet note behind it", function()
    local Blocks = open()
    Blocks.draw(card({ { kind = "tier", text = "Off spec", note = "counts only when nobody rolls main spec" } }), 400)
    local row = rowOf("OFF SPEC")
    expect(rawget(row.words, "_text")).toBe("\194\183 counts only when nobody rolls main spec")
    expect(row.track:IsShown()).toBe(false)
    expect(row.tile:IsShown()).toBe(false)
    Blocks.draw(card({ { kind = "tier", text = "Main spec" } }), 400)
    expect(rawget(rowOf("MAIN SPEC").words, "_text")).toBe("")
    scenarios.noErrors()
  end)

  it("draws a roller with position, class tile, name, a bar as long as the roll is high, and the number", function()
    local Blocks = open()
    Blocks.draw(card({ rank() }), 400)
    local row = rowOf("Vexa")
    expect(rawget(row.place, "_text")).toBe("1")
    expect(row.tile:IsShown()).toBe(true)
    expect(rawget(row.value, "_text")).toBe("71")
    expect(row.track:GetHeight()).toBe(3)
    expect(row.fill:GetWidth()).toBe(row.track:GetWidth() * 0.71)
    expect(row.pills[1]:IsShown()).toBe(false)
    expect(row.band._set.SetColorTexture[4]).toBe(0) -- no band behind a row that neither leads nor is the player's
    scenarios.noErrors()
  end)

  it("puts the plaques behind the name, then the note, and a band behind the one who leads", function()
    local Blocks = open()
    local pills = { { text = "\195\1512" }, { text = "Leading", look = "gold" } }
    Blocks.draw(card({ rank({ pills = pills, note = "1 of 2 rolls", lead = true }) }), 400)
    local row = rowOf("Vexa")
    expect(row.pills[1]:IsShown()).toBe(true)
    expect(row.pills[2]:IsShown()).toBe(true)
    expect(#mock.texts("Leading")).toBe(1)
    local first, second = select(4, row.pills[1]:GetPoint()), select(4, row.pills[2]:GetPoint())
    expect(first > 62).toBe(true)
    expect(second > first).toBe(true)
    expect(select(4, row.words:GetPoint()) > second).toBe(true)
    expect(rawget(row.words, "_text")).toBe("1 of 2 rolls")
    expect(row.band._set.SetColorTexture[4] > 0).toBe(true)
    scenarios.noErrors()
  end)

  it("marks the player's own row, and dims a roll that does not rank yet", function()
    local Blocks = open()
    Blocks.draw(card({ rank({ mine = true }) }), 400)
    expect(rowOf("Vexa").band._set.SetColorTexture[4] > 0).toBe(true)
    Blocks.draw(card({ rank({ dim = true, place = "\226\128\147", value = "...", share = 0 }) }), 400)
    local row = rowOf("Vexa")
    expect(row.band._set.SetColorTexture[4]).toBe(0)
    expect(row.fill:IsShown()).toBe(false)
    expect(rawget(row.value, "_text")).toBe("...")
    scenarios.noErrors()
  end)

  it("uses its rows again, and hides the ones a shorter roll does not need", function()
    local Blocks = open()
    local three = Blocks.draw(card({ rank(), rank({ parts = { { text = "Quill" } } }), rank() }), 400)
    local one = Blocks.draw(card({ rank() }), 400)
    expect(three - one).toBe(50)
    expect(#mock.texts("Quill")).toBe(0)
    scenarios.noErrors()
  end)
end)
