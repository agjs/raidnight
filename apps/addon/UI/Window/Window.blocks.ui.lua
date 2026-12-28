-- Draws the blocks of a view, one under the other. Every frame is made once and used again: a redraw changes
-- texts and places. The simple blocks are drawn here; the groups and the items have their own files.
local _, ns = ...
---@class UIWindowBlocks
local Blocks = ns.module("UI.Window.Blocks")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type UIWindowRoster
local Roster = ns.module("UI.Window.Roster")
---@type UIWindowItems
local Items = ns.module("UI.Window.Items")

-- One row of text: a large, a normal and a small text, a small and a normal one at the right, and a line under
-- it. A block places the ones it uses; the others stay empty.
---@class RaidNightTextRow: ForeverFrame
---@field big ForeverFontString
---@field text ForeverFontString
---@field small ForeverFontString
---@field side ForeverFontString
---@field value ForeverFontString
---@field rule ForeverTexture

---@class RaidNightStatCell: ForeverFrame
---@field value ForeverFontString
---@field label ForeverFontString

local COLOR, INNER = Style.COLOR, Style.INNER
-- The column a line's label stands in, and how wide one count is: five fit side by side.
local LABEL_WIDTH, STAT_WIDTH = 100, math.floor(Style.INNER / 5)

---@type { take: (fun(): RaidNightTextRow), rest: fun() }
local rows
---@type { take: (fun(): RaidNightStatCell), rest: fun() }
local cells

---@return RaidNightTextRow
local function createRow()
  ---@type RaidNightTextRow
  local row = CreateFrame("Frame", nil, Canvas.content())
  row.big = Widgets.fontString(row, "GameFontNormalLarge", COLOR.ivory)
  row.text = Widgets.fontString(row, "GameFontHighlight", COLOR.ivory)
  row.small = Widgets.fontString(row, "GameFontHighlightSmall", COLOR.muted)
  row.side = Widgets.fontString(row, "GameFontHighlightSmall", COLOR.muted, "RIGHT")
  row.value = Widgets.fontString(row, "GameFontHighlight", COLOR.ivory, "RIGHT")
  row.rule = Widgets.hairline(row, "BOTTOM", COLOR.rule)
  return row
end

---@return RaidNightStatCell
local function createCell()
  ---@type RaidNightStatCell
  local cell = CreateFrame("Frame", nil, Canvas.content())
  cell:SetSize(STAT_WIDTH, 36)
  cell.value = Widgets.fontString(cell, "GameFontNormalLarge", COLOR.ivory)
  Widgets.span(cell.value, cell, 0, STAT_WIDTH - 4, 0)
  cell.label = Widgets.fontString(cell, "GameFontHighlightSmall", COLOR.muted)
  Widgets.span(cell.label, cell, 0, STAT_WIDTH - 4, 19)
  return cell
end

-- A row at `top`, `height` high, with nothing in it yet.
---@param top number
---@param height number
---@return RaidNightTextRow
local function row(top, height)
  local frame = rows.take()
  frame:ClearAllPoints()
  frame:SetPoint("TOPLEFT", Canvas.content(), "TOPLEFT", 0, -top)
  frame:SetSize(INNER, height)
  for _, fontString in ipairs({ frame.big, frame.text, frame.small, frame.side, frame.value }) do
    fontString:ClearAllPoints()
    fontString:SetWidth(0) -- as wide as its anchors or its text make it
    fontString:SetText("")
  end
  frame.text:SetJustifyH("LEFT")
  Widgets.textColor(frame.text, COLOR.ivory)
  frame.rule:Hide()
  return frame
end

-- Puts a text in a row from `left` to `right` (both from the row's left edge), `down` below its top.
---@param frame RaidNightTextRow
---@param fontString ForeverFontString
---@param left number
---@param right number
---@param down number
---@param text string
local function put(frame, fontString, left, right, down, text)
  Widgets.span(fontString, frame, left, right, down)
  fontString:SetText(text)
end

---@type table<RaidNightBlockKind, fun(block: RaidNightBlock, top: number): number>
local DRAW = {}

function DRAW.gap()
  return 10
end

function DRAW.hero(block, top)
  local frame = row(top, 40)
  put(frame, frame.small, 0, INNER, 0, block.label or "")
  put(frame, frame.big, 0, INNER - 130, 14, block.text or "")
  put(frame, frame.value, INNER - 120, INNER, 17, block.note or "")
  return 42
end

-- A heading stands a little apart from what is above it, unless it is the first thing of the view.
function DRAW.section(block, top)
  local above = top > 0 and 10 or 0
  local frame = row(top + above, 26)
  local right = block.button and Canvas.buttons({ block.button }, INNER, top + above, 22) - 10 or INNER
  frame.text:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, -5)
  frame.text:SetText(block.text or "")
  Widgets.textColor(frame.text, COLOR.brass)
  Widgets.after(frame.small, frame.text, 10, right - 10 - (frame.text:GetStringWidth() or 0), 1)
  frame.small:SetText(block.note or "")
  frame.rule:Show()
  return above + 32
end

function DRAW.stats(block, top)
  for i = 1, #block.items do
    local cell = cells.take()
    cell:ClearAllPoints()
    cell:SetPoint("TOPLEFT", Canvas.content(), "TOPLEFT", (i - 1) * STAT_WIDTH, -(top + 4))
    cell.value:SetText(block.items[i].value)
    cell.label:SetText(block.items[i].label)
  end
  return 46
end

function DRAW.line(block, top)
  local frame = row(top, 22)
  local right = block.button and Canvas.buttons({ block.button }, INNER, top, 22) - 10 or INNER
  if block.right then
    put(frame, frame.value, INNER - 190, right, 5, Widgets.rich({ block.right }))
    right = INNER - 200
  end
  local left = block.label and LABEL_WIDTH or 0
  put(frame, frame.small, 0, left, 6, block.label or "")
  put(frame, frame.text, left, right, 5, Widgets.rich(block.parts or {}))
  return 22
end

function DRAW.action(block, top)
  local frame = row(top, 30)
  local right = Canvas.buttons(block.buttons or {}, INNER, top, 30) - 10
  put(frame, frame.text, 0, right, 9, block.text or "")
  Widgets.textColor(frame.text, COLOR.muted)
  return 30
end

local OPTION_LEFT = 132

function DRAW.option(block, top)
  local frame = row(top, 28)
  if block.button then
    Canvas.buttons({ block.button }, 0, top, 28, false, true)
  end
  put(frame, frame.text, OPTION_LEFT, INNER, 8, block.text or "")
  Widgets.textColor(frame.text, COLOR.muted)
  return 28
end

function DRAW.empty(block, top)
  local buttons = block.buttons or {}
  local frame = row(top, 52)
  put(frame, frame.text, 0, INNER, 26, block.text or "")
  frame.text:SetJustifyH("CENTER")
  if #buttons == 0 then
    return 66
  end
  Canvas.buttons(buttons, INNER, top + 54, Style.BUTTON_HEIGHT, true)
  return 100
end

DRAW.groups = Roster.draw
DRAW.item = Items.draw

function Blocks.build()
  rows = Widgets.pool(createRow)
  cells = Widgets.pool(createCell)
  Roster.build()
  Items.build()
end

-- Draws blocks from the top of the canvas down. `room` is how high a view may be before it scrolls. Returns how
-- high the blocks are together.
---@param blocks RaidNightBlock[]
---@param room number
---@return number
function Blocks.draw(blocks, room)
  local top = 0
  for i = 1, #blocks do
    local draw = DRAW[blocks[i].kind]
    top = top + (draw and draw(blocks[i], top) or 0)
  end
  rows.rest()
  cells.rest()
  Roster.rest()
  Items.rest()
  Canvas.finish(top, room)
  return top
end
