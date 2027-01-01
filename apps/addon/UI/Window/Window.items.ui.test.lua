local fixtures = require("fixtures")
local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

local shard = fixtures.link(17064, "Shard of the Scale")

---@param overrides table?
---@return table block
local function item(overrides)
  local block = {
    kind = "item",
    id = 17064,
    link = shard,
    name = "Shard of the Scale",
    claim = { { text = "Reserved by ", tone = "muted" }, { text = "Vexa", class = "ROGUE" } },
    buttons = { { text = "Start the roll", action = { type = "roll", item = 17064 } } },
  }
  for key, value in pairs(overrides or {}) do
    block[key] = value
  end
  return block
end

---@param setup table?
---@return table Blocks
local function open(setup)
  local ns = start(setup)
  SlashCmdList.RAIDNIGHT("")
  return ns.module("UI.Window.Blocks")
end

-- An item's head is drawn inside the card of its item.
---@param overrides table?
---@return table[] blocks
local function card(overrides)
  return { { kind = "panel", lit = true, rows = { item(overrides) } } }
end

---@return table row the one item row on screen
local function row()
  local found
  for _, object in ipairs(mock.registry.frames) do
    if object._kind == "Frame" and object._shown and rawget(object, "itemName") == "Shard of the Scale" then
      found = object
    end
  end
  return assert(found, "no item row is on screen")
end

describe("Window.items", function()
  it("draws an item with its name in the colour of its quality, who it is for, and its button", function()
    open().draw(card(), 400)
    expect(rawget(row().name, "_text")).toBe("|cffa335eeShard of the Scale|r")
    expect(mock.texts("Reserved by")).toEqual({ "Reserved by Vexa" })
    expect(mock.hasButton("Start the roll")).toBe(true)
    expect(row().tile:IsShown()).toBe(false)
    noErrors()
  end)

  it("shows the game's icon of the item in a square, and neither for an item the game has no icon for", function()
    open().draw(card(), 400)
    expect(row().icon:IsShown()).toBe(true)
    expect(row().square[1]:IsShown()).toBe(true)
    expect(row().icon._set.SetTexture).toEqual({ n = 1, 134400 })
    local withIcon = select(4, row().name:GetPoint(1))
    open({ noSuchItem = { [17064] = true } }).draw(card(), 400)
    expect(row().icon:IsShown()).toBe(false)
    expect(row().square[1]:IsShown()).toBe(false)
    expect(row().square[2]:IsShown()).toBe(false)
    expect(select(4, row().name:GetPoint(1)) < withIcon).toBe(true) -- the words start where the square would be
    noErrors()
  end)

  it("says who won in the size of a name, behind the tile of their class, and who came after", function()
    local Blocks = open()
    Blocks.draw(
      card({
        win = { { text = "Vexa wins", class = "ROGUE" }, { text = "  71 \194\183 main spec", tone = "muted" } },
        tile = "ROGUE",
        extra = "Then Quill 40",
      }),
      400
    )
    expect(#mock.texts("Vexa wins")).toBe(1)
    expect(#mock.texts("Reserved by")).toBe(0)
    expect(row().tile:IsShown()).toBe(true)
    expect(rawget(row().extra, "_text")).toBe("Then Quill 40")
    local _, size = row().claim:GetFont()
    local _, nameSize = row().name:GetFont()
    expect(size).toBe(nameSize) -- as large as the item's name and no larger
    Blocks.draw(card(), 400)
    expect(select(2, row().claim:GetFont()) < nameSize).toBe(true)
    expect(rawget(row().extra, "_text")).toBe("")
    noErrors()
  end)

  it("says in red under the item why it cannot be handed over, and grows for it", function()
    local Blocks = open()
    local plain = Blocks.draw(card(), 400)
    local warned = Blocks.draw(card({ extra = "Then Quill 40", warn = "Vexa is not in the raid." }), 400)
    expect(rawget(row().warn, "_text")).toBe("Vexa is not in the raid.")
    expect(warned > plain).toBe(true)
    noErrors()
  end)

  it("shows the game's tooltip for the item under the mouse, and takes it away again", function()
    open().draw(card(), 400)
    local tooltip = rawget(_G, "GameTooltip")
    local line = row()
    line:GetScript("OnEnter")(line)
    expect(line.glow:IsShown()).toBe(true)
    expect(tooltip._set.SetHyperlink).toEqual({ n = 1, shard })
    expect(tooltip:IsShown()).toBe(true)
    line:GetScript("OnLeave")(line)
    expect(line.glow:IsShown()).toBe(false)
    expect(tooltip:IsShown()).toBe(false)
    noErrors()
  end)

  it("names a pretend item in the tooltip, which the game has nothing to say about", function()
    open({ noSuchItem = { [17064] = true } }).draw(card(), 400)
    local tooltip = rawget(_G, "GameTooltip")
    local line = row()
    line:GetScript("OnEnter")(line)
    expect(tooltip._set.SetHyperlink).toBeNil()
    expect(rawget(tooltip, "_text")).toBe("Shard of the Scale")
    noErrors()
  end)

  it("keeps the texts clear of the buttons, side by side or one under the other", function()
    local Blocks = open()
    local buttons = { { text = "Roll again" }, { text = "Give to Vexa", style = "commit" } }
    Blocks.draw(card({ buttons = buttons }), 400)
    local first = mock.button("Roll again")
    local _, _, _, right = row().name:GetPoint(2)
    expect(right).toBe(select(4, first:GetPoint()) - 1 - 12)
    expect(select(4, row().claim:GetPoint(2))).toBe(right)
    local sideBySide = select(5, mock.button("Give to Vexa"):GetPoint())
    expect(select(5, first:GetPoint())).toBe(sideBySide)
    Blocks.draw(card({ buttons = buttons, stack = true }), 400)
    expect(select(5, mock.button("Roll again"):GetPoint()) ~= select(5, mock.button("Give to Vexa"):GetPoint())).toBe(
      true
    )
    noErrors()
  end)

  it("hides the head a shorter view does not need", function()
    local Blocks = open()
    Blocks.draw(card(), 400)
    Blocks.draw({}, 400)
    expect(#mock.texts("Shard of the Scale")).toBe(0)
    noErrors()
  end)
end)
