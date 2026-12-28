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
  it("draws an item with its name as the game colours it, who it is for, and its button", function()
    open().draw({ item() }, 400)
    expect(rawget(row().name, "_text")).toBe(shard)
    expect(mock.texts("Reserved by")).toEqual({ "Reserved by Vexa" })
    expect(mock.hasButton("Start the roll")).toBe(true)
    noErrors()
  end)

  it("shows the game's icon of the item, and a plain square for an item the game does not know", function()
    open().draw({ item() }, 400)
    expect(row().icon:IsShown()).toBe(true)
    expect(row().icon._set.SetTexture).toEqual({ n = 1, 134400 })
    open({ noSuchItem = { [17064] = true } }).draw({ item() }, 400)
    expect(row().icon:IsShown()).toBe(false)
    noErrors()
  end)

  it("puts how the roll stands before who the item is for", function()
    local Blocks = open()
    Blocks.draw({ item({ state = { { text = "Rolling: Vexa 71", tone = "brass" } } }) }, 400)
    expect(mock.texts("Rolling")).toEqual({ "Rolling: Vexa 71  \194\183  Reserved by Vexa" })
    Blocks.draw({ item({ state = { { text = "Vexa won with 71" } }, claim = {} }) }, 400)
    expect(mock.texts("won with")).toEqual({ "Vexa won with 71" })
    noErrors()
  end)

  it("shows the game's tooltip for the item under the mouse, and takes it away again", function()
    open().draw({ item() }, 400)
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
    open({ noSuchItem = { [17064] = true } }).draw({ item() }, 400)
    local tooltip = rawget(_G, "GameTooltip")
    local line = row()
    line:GetScript("OnEnter")(line)
    expect(tooltip._set.SetHyperlink).toBeNil()
    expect(rawget(tooltip, "_text")).toBe("Shard of the Scale")
    noErrors()
  end)

  it("keeps the texts clear of the buttons, and hides the row a shorter view does not need", function()
    local Blocks = open()
    Blocks.draw({ item({ buttons = { { text = "Roll again" }, { text = "Give to Vexa", style = "commit" } } }) }, 400)
    local first = mock.button("Roll again")
    local _, _, _, right = row().name:GetPoint(2)
    expect(right).toBe(select(4, first:GetPoint()) - 12)
    expect(select(4, row().claim:GetPoint(2))).toBe(right)
    Blocks.draw({}, 400)
    expect(#mock.texts("Shard of the Scale")).toBe(0)
    noErrors()
  end)
end)
