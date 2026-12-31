-- Draws the blocks of a view, one under the other. Every frame is made once and used again: a redraw changes
-- texts and places. The simple blocks are drawn here; lines and settings (Window.rows), the groups
-- (Window.roster) and the items (Window.items) have their own files. A panel draws its rows inside itself.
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
---@type UIWindowRows
local Rows = ns.module("UI.Window.Rows")
---@type UIWindowRoster
local Roster = ns.module("UI.Window.Roster")
---@type UIWindowItems
local Items = ns.module("UI.Window.Items")
---@type UIWindowActions
local Actions = ns.module("UI.Window.Actions")

-- The first line of a tab: a small heading, and how many are here or a status.
---@class RaidNightCaptionFrame: ForeverFrame
---@field cap ForeverFontString
---@field status ForeverFontString
---@field light ForeverTexture
---@field here ForeverFontString
---@field missing ForeverFontString
---@field bar RaidNightBarFrame

---@class RaidNightPanelFrame: ForeverFrame
---@field title ForeverFontString
---@field note ForeverFontString
---@field more ForeverFontString
---@field rule ForeverTexture under the heading
---@field list string|false the list the mouse wheel pages through

---@class RaidNightStatCell: ForeverFrame
---@field value ForeverFontString
---@field label ForeverFontString

local COLOR = Style.COLOR
local GAP = Style.GAP
local PANEL_HEAD, PANEL_FOOT, STAT_HEIGHT = 38, 28, 46

---@type { take: (fun(): RaidNightCaptionFrame), rest: fun() }
local captions
---@type { take: (fun(): RaidNightPanelFrame), rest: fun() }
local panels
---@type { take: (fun(): RaidNightStatCell), rest: fun() }
local cells

---@return RaidNightCaptionFrame
local function createCaption()
  ---@type RaidNightCaptionFrame
  local frame = CreateFrame("Frame", nil, Canvas.content())
  frame.cap = Widgets.fontString(frame, "cap", COLOR.brass)
  frame.status = Widgets.fontString(frame, "sub", COLOR.muted, "RIGHT")
  frame.light = Paint.picture(frame, "ARTWORK", "gem", 11, COLOR.green)
  frame.here = Widgets.fontString(frame, "button", COLOR.bright)
  frame.missing = Widgets.fontString(frame, "sub", COLOR.muted, "RIGHT")
  frame.bar = Pieces.bar(frame)
  frame.bar:SetPoint("TOPRIGHT", frame, "TOPRIGHT", -1, -19)
  frame.here:SetPoint("TOPLEFT", frame.bar, "TOPLEFT", 0, 18)
  frame.missing:SetPoint("TOPRIGHT", frame.bar, "TOPRIGHT", 0, 18)
  return frame
end

---@return RaidNightPanelFrame
local function createPanel()
  ---@type RaidNightPanelFrame
  local frame = CreateFrame("Frame", nil, Canvas.content())
  frame:SetFrameLevel(Canvas.content():GetFrameLevel() + 1)
  frame.list = false
  Pieces.sink(frame)
  frame.title = Widgets.fontString(frame, "cap", COLOR.brass)
  frame.title:SetPoint("TOPLEFT", frame, "TOPLEFT", Rows.PAD, -14)
  frame.note = Widgets.fontString(frame, "small", COLOR.dim, "RIGHT")
  frame.more = Widgets.fontString(frame, "small", COLOR.dim)
  frame.rule = Widgets.texture(frame, "ARTWORK", COLOR.rule)
  frame.rule:SetHeight(1)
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

-- How many are here: the two counts over the bar.
---@param frame RaidNightCaptionFrame
---@param bar RaidNightAttendance?
local function fillBar(frame, bar)
  frame.bar:SetShown(bar ~= nil)
  frame.here:SetText(bar and (bar.here .. " of " .. bar.of .. " here") or "")
  frame.missing:SetText(bar and ((bar.of - bar.here) .. " missing") or "")
  if bar then
    Pieces.setBar(frame.bar, bar.of > 0 and bar.here / bar.of or 0)
  end
end

-- A few words at the right, after a small light when they have a tone.
---@param frame RaidNightCaptionFrame
---@param status RaidNightPart?
local function fillStatus(frame, status)
  local lit = status ~= nil and status.tone ~= nil
  frame.light:SetShown(lit)
  frame.status:SetText(status and status.text or "")
  frame.status:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, -2)
  if lit then
    frame.light:SetPoint("RIGHT", frame.status, "RIGHT", -(math.ceil(frame.status:GetStringWidth() or 0) + 6), 0)
  end
end

---@param frame RaidNightCaptionFrame
---@param block RaidNightBlock
---@param width number
local function fillCaption(frame, block, width)
  fillBar(frame, block.bar)
  fillStatus(frame, block.status)
  local room = width - (block.bar and Pieces.BAR_WIDTH + 16 or 0)
  Widgets.span(frame.cap, frame, 0, room, block.bar and 12 or 4)
  frame.cap:SetText(Widgets.caps(block.text))
end

function DRAW.caption(block, top, left, width)
  local frame = captions.take()
  local height = block.bar and 30 or 20
  frame:ClearAllPoints()
  frame:SetPoint("TOPLEFT", Canvas.content(), "TOPLEFT", left, -top)
  frame:SetSize(width, height)
  fillCaption(frame, block, width)
  return height + GAP
end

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
    cell:ClearAllPoints()
    cell:SetPoint("TOPLEFT", Canvas.content(), "TOPLEFT", left + (index - 1) * each, -(top + 4))
    cell:SetSize(each, STAT_HEIGHT - 8)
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
DRAW.item = Items.draw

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
  frame.rule:SetPoint("TOPLEFT", frame, "TOPLEFT", 1, -PANEL_HEAD)
  frame.rule:SetPoint("TOPRIGHT", frame, "TOPRIGHT", -1, -PANEL_HEAD)
  return PANEL_HEAD
end

function DRAW.panel(block, top, left, width)
  local frame = panels.take()
  frame:ClearAllPoints()
  frame:SetPoint("TOPLEFT", Canvas.content(), "TOPLEFT", left, -top)
  frame.list = block.wheel or false
  frame:EnableMouseWheel(block.wheel ~= nil)
  local down = panelHead(frame, block, top, left, width)
  for index, row in ipairs(block.rows or {}) do
    local draw = row.kind == "setting" and Rows.setting or Rows.line
    down = down + draw(row, top + down, left + 1, width - 2, true, index > 1)
  end
  frame.more:SetText(block.more or "")
  if block.more then
    frame.more:SetPoint("TOPLEFT", frame, "TOPLEFT", Rows.PAD, -(down + 8))
    down = down + PANEL_FOOT
  end
  frame:SetSize(width, down + 1)
  return down + 1 + GAP
end

function Blocks.build()
  captions = Widgets.pool(createCaption)
  panels = Widgets.pool(createPanel)
  cells = Widgets.pool(createCell)
  Rows.build()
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
    top = top + (draw and draw(blocks[i], top, 0, Style.INNER) or 0)
  end
  captions.rest()
  panels.rest()
  cells.rest()
  Rows.rest()
  Roster.rest()
  Items.rest()
  Canvas.finish(top, room)
  return top
end
