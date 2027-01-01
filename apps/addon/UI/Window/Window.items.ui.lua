-- The head of the card of the item that is being dealt with: its icon and name, a line about it or who won it,
-- who came after, why it cannot be handed over, and its buttons at the right. The mouse on it shows the game's own
-- tooltip for the item. The icon's square is drawn only when the game has an icon for the item.
local _, ns = ...
---@class UIWindowItems
local Items = ns.module("UI.Window.Items")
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
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreText
local Text = ns.module("Core.Text")

---@class RaidNightItemRow: ForeverFrame
---@field icon ForeverTexture
---@field square ForeverTexture[] the rim and the dark ground of the icon
---@field name ForeverFontString
---@field claim ForeverFontString
---@field tile RaidNightTileFrame the winner's class
---@field extra ForeverFontString
---@field warn ForeverFontString
---@field glow ForeverTexture
---@field link string the item's link, for the tooltip; "" when the row is not in use
---@field itemName string

local COLOR = Style.COLOR
local PAD, ICON, TOP = 12, 38, 11
local LINE, SMALL_LINE = 21, 18

---@type { take: (fun(): RaidNightItemRow), rest: fun() }
local rows

---@param row RaidNightItemRow
local function addIcon(row)
  local rim = row:CreateTexture(nil, "BORDER")
  rim:SetColorTexture(0.639, 0.208, 0.933, 1) -- the purple of an epic item's rim, as the game draws it
  local line, size = Api.lineWidth(row), Api.snap(row, ICON + 2)
  rim:SetPoint("TOPLEFT", row, "TOPLEFT", Api.snap(row, PAD), -Api.snap(row, TOP))
  rim:SetSize(size, size)
  local back = Widgets.texture(row, "ARTWORK", { 0.05, 0.05, 0.045, 1 })
  back:SetPoint("TOPLEFT", rim, "TOPLEFT", line, -line)
  back:SetSize(size - line * 2, size - line * 2)
  row.icon = row:CreateTexture(nil, "OVERLAY")
  row.icon:SetAllPoints(back)
  row.icon:SetTexCoord(0.07, 0.93, 0.07, 0.93)
  row.square = { rim, back }
end

---@return RaidNightItemRow
local function create()
  ---@type RaidNightItemRow
  local row = CreateFrame("Frame", nil, Canvas.content())
  row:SetFrameLevel(Canvas.content():GetFrameLevel() + 2)
  row:EnableMouse(true)
  row.link, row.itemName = "", ""
  row.glow = Paint.rect(row, "BACKGROUND", 0, COLOR.hover)
  row.glow:Hide()
  addIcon(row)
  row.name = Widgets.fontString(row, "big", COLOR.ivory)
  row.claim = Widgets.fontString(row, "sub", COLOR.muted)
  row.tile = Pieces.tile(row, 18)
  row.extra = Widgets.fontString(row, "small", COLOR.dim)
  row.warn = Widgets.fontString(row, "small", COLOR.red)
  row.warn:SetWordWrap(true) -- a reason is a whole sentence: it may take a second line
  row:SetScript("OnEnter", function(self)
    self.glow:Show()
    Api.showItemTooltip(self, self.link, self.itemName)
  end)
  row:SetScript("OnLeave", function(self)
    self.glow:Hide()
    Api.hideTooltip()
  end)
  return row
end

function Items.build()
  rows = Widgets.pool(create)
end

function Items.rest()
  rows.rest()
end

-- Shows the item's icon in its square, or neither when the game has no icon for it. Returns where the words start.
---@param row RaidNightItemRow
---@param itemId integer
---@return number
local function showIcon(row, itemId)
  local icon = Api.itemIcon(itemId)
  row.icon:SetShown(icon ~= nil)
  row.square[1]:SetShown(icon ~= nil)
  row.square[2]:SetShown(icon ~= nil)
  if not icon then
    return PAD
  end
  row.icon:SetTexture(icon)
  return PAD + ICON + 14
end

-- The item's name in the colour of its quality, as its link has it, without the link's brackets.
---@param block RaidNightBlock
---@return string
local function coloredName(block)
  local hex = tostring(block.link or ""):match("|c%x%x(%x%x%x%x%x%x)")
  return Text.color(hex or Text.COLORS.epic, block.name or "")
end

-- The second line: who won, behind the tile of their class, or what there is to say about the item.
---@param row RaidNightItemRow
---@param block RaidNightBlock
---@param left number
---@param right number
local function secondLine(row, block, left, right)
  local won = block.win ~= nil
  row.tile:SetShown(won)
  if won then
    Pieces.setTile(row.tile, block.tile ~= "" and block.tile or nil)
    row.tile:SetPoint("TOPLEFT", row, "TOPLEFT", Api.snap(row, left), -Api.snap(row, TOP + LINE - 1))
    left = left + 25
  end
  Widgets.setStyle(row.claim, won and "big" or "sub")
  Widgets.span(row.claim, row, left, right, TOP + LINE)
  row.claim:SetText(Widgets.rich(block.win or block.claim or {}))
end

-- The quiet lines under that: who came after, and in red why the item cannot be handed over, which may take
-- two lines. Returns how far down the words reach.
---@param row RaidNightItemRow
---@param block RaidNightBlock
---@param left number
---@param right number
---@return number
local function lastLines(row, block, left, right)
  local down = TOP + LINE * 2 + 2
  row.extra:SetText(block.extra or "")
  row.warn:SetText(block.warn or "")
  if block.extra then
    Widgets.span(row.extra, row, left, right, down)
    down = down + SMALL_LINE
  end
  if block.warn then
    -- a width of its own, not two anchors: the text's height is then known at once
    row.warn:ClearAllPoints()
    row.warn:SetPoint("TOPLEFT", row, "TOPLEFT", left, -down)
    row.warn:SetWidth(right - left)
    down = down + math.max(SMALL_LINE, math.ceil(row.warn:GetStringHeight() or 0) + 4)
  end
  return down
end

-- Draws the card's buttons at its right. Returns where the words must end, from the card's left.
---@param buttons RaidNightButton[]
---@param top number
---@param left number
---@param width number
---@param how RaidNightButtonRow
---@return number
local function buttonsEdge(buttons, top, left, width, how)
  if #buttons == 0 then
    return width - PAD - 12
  end
  return Canvas.buttons(buttons, left + width - PAD, top + TOP, Style.BUTTON_HEIGHT, how) - left - 12
end

-- Draws the head of an item's card `top` below the canvas's top. Returns its height.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@return number
function Items.draw(block, top, left, width)
  local row = rows.take()
  local buttons = block.buttons or {}
  local how = { stacked = block.stack == true }
  local edge = buttonsEdge(buttons, top, left, width, how)
  row.link, row.itemName = block.link or "", block.name or ""
  local words = showIcon(row, block.id or 0)
  Widgets.span(row.name, row, words, edge, TOP)
  row.name:SetText(coloredName(block))
  secondLine(row, block, words, edge)
  local down = lastLines(row, block, words, how.stacked and edge or (width - PAD)) -- beside stacked buttons
  local stacked = how.stacked and (TOP + #buttons * (Style.BUTTON_HEIGHT + 6)) or 0
  local height = math.max(down, TOP + ICON + 2, stacked) + TOP - 2
  Widgets.place(row, Canvas.content(), left, top, width, height)
  return height
end
