-- Draws the blocks of a view, one under the other. Every frame is made once and used again: a redraw changes
-- texts and places. The simple blocks are drawn here; a tab's first line (Window.caption), lines and settings
-- (Window.rows), the groups (Window.roster), the items (Window.items) and a roll (Window.roll) have their own
-- files. A panel draws its rows inside itself.
local _, ns = ...
---@class UIWindowBlocks
local Blocks = ns.module("UI.Window.Blocks")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type UIWindowPieces
local Pieces = ns.module("UI.Window.Pieces")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type UIWindowCaption
local Caption = ns.module("UI.Window.Caption")
---@type UIWindowRows
local Rows = ns.module("UI.Window.Rows")
---@type UIWindowRoster
local Roster = ns.module("UI.Window.Roster")
---@type UIWindowItems
local Items = ns.module("UI.Window.Items")
---@type UIWindowRoll
local Roll = ns.module("UI.Window.Roll")
---@type UIWindowMenu
local Menu = ns.module("UI.Window.Menu")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type UIWindowActions
local Actions = ns.module("UI.Window.Actions")

---@class RaidNightPanelFrame: ForeverFrame
---@field title ForeverFontString
---@field note ForeverFontString
---@field more ForeverFontString
---@field rule ForeverTexture under the heading
---@field rim ForeverTexture black, or brass around the card of the item being dealt with
---@field list string|false the list the mouse wheel pages through

---@class RaidNightStatCell: ForeverFrame
---@field value ForeverFontString
---@field label ForeverFontString

local COLOR = Style.COLOR
local GAP = Style.GAP
local PANEL_HEAD, PANEL_FOOT, STAT_HEIGHT = 38, 28, 46

---@type { take: (fun(): RaidNightPanelFrame), rest: fun() }
local panels
---@type { take: (fun(): RaidNightStatCell), rest: fun() }
local cells

---@return RaidNightPanelFrame
local function createPanel()
  ---@type RaidNightPanelFrame
  local frame = CreateFrame("Frame", nil, Canvas.content())
  frame:SetFrameLevel(Canvas.content():GetFrameLevel() + 1)
  frame.list = false
  frame.rim = Pieces.sink(frame)
  frame.title = Widgets.fontString(frame, "cap", COLOR.brass)
  frame.title:SetPoint("TOPLEFT", frame, "TOPLEFT", Rows.PAD, -14)
  frame.note = Widgets.fontString(frame, "small", COLOR.dim, "RIGHT")
  frame.more = Widgets.fontString(frame, "small", COLOR.dim)
  frame.rule = Widgets.texture(frame, "ARTWORK", COLOR.rule)
  frame.rule:SetHeight(Widgets.whole(frame, 1))
  frame:SetScript("OnMouseWheel", function(self, delta)
    if self.list then
      Actions.run({ type = "page", list = self.list, by = -delta })
    end
  end)
  return frame
end

---@return RaidNightStatCell
local function createCell()
  ---@type RaidNightStatCell
  local cell = CreateFrame("Frame", nil, Canvas.content())
  cell.value = Widgets.fontString(cell, "heading", COLOR.bright)
  cell.value:SetPoint("TOPLEFT", cell, "TOPLEFT", 0, 0)
  cell.label = Widgets.fontString(cell, "small", COLOR.dim)
  cell.label:SetPoint("TOPLEFT", cell, "TOPLEFT", 0, -21)
  return cell
end

---@type table<RaidNightBlockKind, fun(block: RaidNightBlock, top: number, left: number, width: number): number>
local DRAW = {}

function DRAW.gap()
  return 10
end

DRAW.caption = Caption.draw

-- A heading stands a little apart from what is above it.
function DRAW.section(block, top, left, width)
  local above = top > 0 and 8 or 0
  local at = top + above
  local row = Rows.take(at, left, width, 30)
  local right = block.button and Canvas.buttons({ block.button }, left + width, at, 30) - left - 10 or width
  Rows.put(row, row.value, 0, right, 8, block.note or "")
  Rows.put(row, row.heading, 0, right - math.ceil(row.value:GetStringWidth() or 0) - 12, 4, block.text or "")
  return above + 36
end

function DRAW.stats(block, top, left, width)
  local each = math.floor(width / math.max(5, #block.items))
  for index = 1, #block.items do
    local cell = cells.take()
    Widgets.place(cell, Canvas.content(), left + (index - 1) * each, top + 4, each, STAT_HEIGHT - 8)
    cell.value:SetText(block.items[index].value)
    cell.label:SetText(block.items[index].label)
    cell.label:SetWidth(each - 4)
  end
  return STAT_HEIGHT
end

function DRAW.action(block, top, left, width)
  local row = Rows.take(top, left, width, 36)
  local right = Canvas.buttons(block.buttons or {}, left + width, top, 36) - left - 10
  Rows.put(row, row.text, 0, right, 11, block.text or "")
  Widgets.textColor(row.text, COLOR.muted)
  return 36
end

function DRAW.switch(block, top, left)
  Canvas.buttons(block.buttons, left, top, Style.BUTTON_HEIGHT, { fromLeft = true, joined = true })
  return Style.BUTTON_HEIGHT + 8
end

function DRAW.chooser(block, top, left, width)
  local right = Canvas.buttons(block.buttons or {}, left + width, top, 36) - 12
  Menu.chooser(block, top, left, right, 36)
  return 36
end

local OPTION_LEFT = 140

function DRAW.option(block, top, left, width)
  local row = Rows.take(top, left, width, 32)
  if block.button then
    Canvas.buttons({ block.button }, left, top, 32, { fromLeft = true, small = true })
  end
  Rows.put(row, row.text, OPTION_LEFT, width, 9, block.text or "")
  Widgets.textColor(row.text, COLOR.muted)
  return 32
end

function DRAW.empty(block, top, left, width)
  local buttons = block.buttons or {}
  local row = Rows.take(top, left, width, 52)
  Rows.put(row, row.text, 0, width, 24, block.text or "")
  row.text:SetJustifyH("CENTER")
  if #buttons == 0 then
    return 66
  end
  Canvas.buttons(buttons, left, top + 54, Style.BUTTON_HEIGHT, { centred = true, width = width })
  return 100
end

DRAW.line = Rows.line
DRAW.setting = Rows.setting
DRAW.groups = Roster.draw

-- What a panel can hold, and who draws it.
-- after the place come two flags: that the row is in a panel, and that a rule goes above it
---@alias RaidNightRowDraw fun(block: RaidNightBlock, top: number, left: number, width: number, ...: boolean): number
---@type table<RaidNightBlockKind, RaidNightRowDraw>
local IN_PANEL = {
  line = Rows.line,
  prose = Rows.prose,
  setting = Rows.setting,
  item = Items.draw,
  timer = Roll.timer,
  tier = Roll.tier,
  rank = Roll.rank,
}

-- The heading of a panel: its name in capitals, a note, and one button at the right.
---@param frame RaidNightPanelFrame
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@return number
local function panelHead(frame, block, top, left, width)
  frame.title:SetText(Widgets.caps(block.text))
  frame.rule:SetShown(block.text ~= nil)
  if not block.text then
    frame.note:SetText("")
    return 0
  end
  local edge = left + width - Rows.PAD
  local right = block.button and Canvas.buttons({ block.button }, edge, top, PANEL_HEAD) - left - 10 or width - Rows.PAD
  frame.note:ClearAllPoints()
  frame.note:SetPoint("TOPRIGHT", frame, "TOPLEFT", right, -13)
  frame.note:SetText(block.note or "")
  local line, down = Api.lineWidth(frame), Api.snap(frame, PANEL_HEAD)
  frame.rule:SetPoint("TOPLEFT", frame, "TOPLEFT", line, -down)
  frame.rule:SetPoint("TOPRIGHT", frame, "TOPRIGHT", -line, -down)
  return PANEL_HEAD
end

function DRAW.panel(block, top, left, width)
  local frame = panels.take()
  frame.list = block.wheel or false
  frame:EnableMouseWheel(block.wheel ~= nil)
  Paint.fill(frame.rim, block.lit and COLOR.line or COLOR.black)
  local down = panelHead(frame, block, top, left, width)
  for index, row in ipairs(block.rows or {}) do
    local draw = IN_PANEL[row.kind] or Rows.line
    down = down + draw(row, top + down, left + 1, width - 2, true, index > 1)
  end
  if block.lit then
    down = down + 6 -- a card ends a little below its last row
  end
  frame.more:SetText(block.more or "")
  if block.more then
    frame.more:SetPoint("TOPLEFT", frame, "TOPLEFT", Rows.PAD, -(down + 8))
    down = down + PANEL_FOOT
  end
  Widgets.place(frame, Canvas.content(), left, top, width, down + 1)
  return down + 1 + GAP
end

function Blocks.build()
  Caption.build()
  panels = Widgets.pool(createPanel)
  cells = Widgets.pool(createCell)
  Rows.build()
  Roster.build()
  Items.build()
  Roll.build()
end

-- The blocks that keep a gap free under them, which is empty when they are the last of a view.
---@type table<RaidNightBlockKind, boolean>
local GAP_UNDER = { panel = true, groups = true }

-- Draws blocks from the top of the canvas down. `room` is how high a view may be before it scrolls. Returns how
-- high the blocks are together.
---@param blocks RaidNightBlock[]
---@param room number
---@return number
function Blocks.draw(blocks, room)
  local top = 0
  for i = 1, #blocks do
    local draw = DRAW[blocks[i].kind]
    top = top + (draw and draw(blocks[i], top, 0, Style.INNER) or 0)
  end
  Caption.rest()
  Menu.rest()
  panels.rest()
  cells.rest()
  Rows.rest()
  Roster.rest()
  Items.rest()
  Roll.rest()
  local last = blocks[#blocks]
  Canvas.finish(top, room, last and GAP_UNDER[last.kind] and GAP or 0)
  return top
end
