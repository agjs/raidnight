local mock = require("wow-mock")
local scenarios = require("scenarios")

---@return table Rows
---@return table Blocks
local function open()
  local ns = scenarios.start()
  SlashCmdList.RAIDNIGHT("")
  ns.module("UI.Window.Blocks").draw({}, 400)
  return ns.module("UI.Window.Rows"), ns.module("UI.Window.Blocks")
end

-- The row on screen that shows `text`.
---@param text string
---@return table row
local function rowOf(text)
  for _, object in ipairs(mock.registry.frames) do
    local words = object._kind == "FontString" and object._parent._shown and rawget(object, "_text")
    if words and tostring(words):find(text, 1, true) and rawget(object._parent, "link") ~= nil then
      return object._parent
    end
  end
  error("no row shows " .. text)
end

describe("Window.rows", function()
  it("draws a line with its label in a column of its own, then a tile, the words and a plaque", function()
    local Rows = open()
    local height = Rows.line({
      kind = "line",
      label = "Your reserves",
      tile = "ROGUE",
      parts = { { text = "Warden's Keyring", tone = "epic" } },
      pill = { text = "x2" },
    }, 0, 0, 520, true, true)
    expect(height).toBe(Rows.LINE)
    local row = rowOf("Warden's Keyring")
    expect(row.rule:IsShown()).toBe(true)
    expect(select(4, row.label:GetPoint(1))).toBe(Rows.PAD)
    expect(row.tile:IsShown()).toBe(true)
    expect(select(4, row.tile:GetPoint(1))).toBe(Rows.PAD + 108)
    expect(select(4, row.text:GetPoint(1))).toBe(Rows.PAD + 108 + 28)
    expect(row.pill:IsShown()).toBe(true)
    expect(select(4, row.pill:GetPoint(1)) > Rows.PAD + 108 + 28).toBe(true) -- behind the words
    expect(row.role:IsShown()).toBe(false)
    scenarios.noErrors()
  end)

  it("puts the role in a column of its own, and small buttons at the line's end", function()
    local Rows = open()
    local skip = { text = "Skip", action = { type = "skip", name = "Vexa Nightbloom" } }
    Rows.line(
      { kind = "line", parts = { { text = "Vexa Nightbloom" } }, role = "healer", buttons = { skip } },
      0,
      0,
      520,
      true
    )
    local row = rowOf("Vexa Nightbloom")
    expect(row.role:IsShown()).toBe(true)
    expect(row.role._set.SetTexture[1]).toContain("role-healer.tga")
    expect(row.rule:IsShown()).toBe(false)
    local button = mock.button("Skip")
    expect(button:GetHeight()).toBe(23)
    expect(select(4, button:GetPoint()) + button:GetWidth()).toBe(520 - Rows.PAD)
    expect(select(4, row.text:GetPoint(2))).toBe(select(4, button:GetPoint()) - 10) -- the words end before it
    scenarios.noErrors()
  end)

  it("is lower outside a panel, and as high as its button needs when it has one", function()
    local Rows = open()
    expect(Rows.line({ kind = "line", parts = { { text = "Join the raid group." } } }, 0, 0, 520)).toBe(24)
    local sort = { text = "Sort the groups", style = "primary" }
    expect(Rows.line({ kind = "line", pill = { text = "3 to move" }, button = sort }, 40, 0, 520)).toBe(31)
    expect(mock.button("Sort the groups"):GetHeight()).toBe(27)
    expect(mock.shows("3 to move")).toBe(true)
    scenarios.noErrors()
  end)

  it("shows the game's tooltip for the item a line is about, and nothing for any other line", function()
    local Rows = open()
    Rows.line({ kind = "line", parts = { { text = "Shard" } }, item = { id = 17064, name = "Shard" } }, 0, 0, 520, true)
    Rows.line({ kind = "line", parts = { { text = "Plain words" } } }, 40, 0, 520, true)
    local item, plain = rowOf("Shard"), rowOf("Plain words")
    expect(item.link).toBe("item:17064")
    expect(item._set.EnableMouse).toEqual({ n = 1, true })
    expect(plain._set.EnableMouse).toEqual({ n = 1, false }) -- it lets the window be dragged
    plain:GetScript("OnEnter")(plain)
    expect(plain.glow:IsShown()).toBe(false)
    expect(GameTooltip._set.SetHyperlink).toBeNil()
    item:GetScript("OnEnter")(item)
    expect(item.glow:IsShown()).toBe(true)
    expect(GameTooltip._set.SetHyperlink[1]).toBe("item:17064")
    item:GetScript("OnLeave")(item)
    expect(item.glow:IsShown()).toBe(false)
    scenarios.noErrors()
  end)

  it("shows what an ability does with the mouse on its name, and forgets it when the row is used again", function()
    local Rows = open()
    local spell = { id = 1258971, name = "Mycosis", note = "A disease." }
    local parts = { { text = "Mycosis", tone = "spell", spell = spell }, { text = ": walk out", tone = "ivory" } }
    Rows.line({ kind = "line", parts = parts }, 0, 0, 520, true)
    local row = rowOf("|cff71d5ff|Hspell:1258971|hMycosis|h|r|cffefe6d2: walk out|r")
    expect(row._set.EnableMouse).toEqual({ n = 1, true })
    expect(row._set.SetHyperlinksEnabled).toEqual({ n = 1, true })
    row:GetScript("OnHyperlinkEnter")(row, "spell:1")
    expect(GameTooltip._set.SetHyperlink).toBeNil()
    row:GetScript("OnHyperlinkEnter")(row, "spell:1258971")
    expect(GameTooltip._set.SetHyperlink[1]).toBe("spell:1258971")
    row:GetScript("OnHyperlinkLeave")(row)
    Rows.rest()
    Rows.line({ kind = "line", parts = { { text = "Plain words" } } }, 0, 0, 520, true)
    expect(rowOf("Plain words")).toBe(row)
    expect(next(row.spells)).toBeNil()
    expect(row._set.EnableMouse).toEqual({ n = 1, false })
    scenarios.noErrors()
  end)

  it("gives a text as many lines as it needs, and a label beside the first", function()
    local Rows = open()
    local words = { { text = ("The tank walks him to clean snow. "):rep(8), tone = "ivory" } }
    local one = Rows.prose({ kind = "prose", parts = { { text = "Short." } } }, 0, 0, 520, true)
    expect(one).toBe(33) -- a line of 13, and 10 above and below it
    local wide = Rows.prose({ kind = "prose", parts = words }, 40, 0, 520, true)
    local narrow = Rows.prose({ kind = "prose", label = "Where raids fail", parts = words }, 200, 0, 520, true, true)
    expect(wide > one).toBe(true)
    expect(narrow > wide).toBe(true)
    expect((wide - one) % 17).toBe(0) -- each line more is 13 high and 4 apart
    expect(mock.shows("Where raids fail")).toBe(true)
    scenarios.noErrors()
  end)

  it("draws a setting as a name over a sentence, with the halves of its switch joined at the right", function()
    local Rows = open()
    local height = Rows.setting({
      kind = "setting",
      text = "Hand out by itself",
      note = "Off: you start each roll",
      buttons = { { text = "On", style = "off" }, { text = "Off", style = "on" } },
    }, 0, 0, 520, true, true)
    expect(height).toBe(52)
    local row = rowOf("Hand out by itself")
    expect(rawget(row.note, "_text")).toBe("Off: you start each roll")
    local on, off = mock.button("On"), mock.button("Off")
    expect(select(4, off:GetPoint())).toBe(select(4, on:GetPoint()) + on:GetWidth())
    expect(on:GetHeight()).toBe(27)
    scenarios.noErrors()
  end)

  it("uses its rows again, and empties what a row no longer shows", function()
    local Rows, Blocks = open()
    Blocks.draw({ { kind = "line", tile = "MAGE", parts = { { text = "First" } }, pill = { text = "x2" } } }, 400)
    local row = rowOf("First")
    local made = #mock.registry.frames
    Blocks.draw({ { kind = "line", parts = { { text = "Second" } } } }, 400)
    expect(#mock.registry.frames).toBe(made)
    expect(rowOf("Second")).toBe(row)
    expect(row.tile:IsShown()).toBe(false)
    expect(row.pill:IsShown()).toBe(false)
    expect(Rows.LINE).toBe(32)
    scenarios.noErrors()
  end)
end)
