-- A dropped item as one row: its icon and name, who it is for, how its roll stands, and its buttons at the right.
-- The mouse on the icon or the name shows the game's own tooltip for the item.
local _, ns = ...
---@class UIWindowItems
local Items = ns.module("UI.Window.Items")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type ServicesApi
local Api = ns.module("Services.Api")

---@class RaidNightItemRow: ForeverFrame
---@field icon ForeverTexture
---@field name ForeverFontString
---@field claim ForeverFontString
---@field glow ForeverTexture
---@field link string the item's link, for the tooltip; "" when the row is not in use
---@field itemName string

local COLOR = Style.COLOR
local HEIGHT, ICON = 46, 28
local TEXT_LEFT = ICON + 12

---@type { take: (fun(): RaidNightItemRow), rest: fun() }
local rows

---@param row RaidNightItemRow
local function addIcon(row)
  local edge = Widgets.texture(row, "BORDER", COLOR.line)
  edge:SetPoint("TOPLEFT", row, "TOPLEFT", 0, -6)
  edge:SetSize(ICON + 2, ICON + 2)
  local back = Widgets.texture(row, "ARTWORK", { 0.05, 0.05, 0.045, 1 })
  back:SetPoint("TOPLEFT", edge, "TOPLEFT", 1, -1)
  back:SetSize(ICON, ICON)
  row.icon = row:CreateTexture(nil, "OVERLAY")
  row.icon:SetAllPoints(back)
  row.icon:SetTexCoord(0.07, 0.93, 0.07, 0.93)
end

---@return RaidNightItemRow
local function create()
  ---@type RaidNightItemRow
  local row = CreateFrame("Frame", nil, Canvas.content())
  row:SetFrameLevel(Canvas.content():GetFrameLevel() + 2)
  row:EnableMouse(true)
  row.link, row.itemName = "", ""
  row.glow = Widgets.texture(row, "BACKGROUND", COLOR.hover)
  row.glow:SetAllPoints(row)
  row.glow:Hide()
  Widgets.hairline(row, "BOTTOM", COLOR.rule)
  addIcon(row)
  row.name = Widgets.fontString(row, "big", COLOR.ivory)
  row.claim = Widgets.fontString(row, "sub", COLOR.muted)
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

---@param row RaidNightItemRow
---@param itemId integer
local function showIcon(row, itemId)
  local icon = Api.itemIcon(itemId)
  if icon then
    row.icon:SetTexture(icon)
    row.icon:Show()
  else
    row.icon:Hide() -- an item the game does not know: the dark square stays
  end
end

-- Under the name: how the roll stands, when there is one, then who the item is for.
---@param block RaidNightBlock
---@return string
local function secondLine(block)
  local claim = Widgets.rich(block.claim or {})
  if not block.state or claim == "" then
    return block.state and Widgets.rich(block.state) or claim
  end
  return Widgets.rich(block.state) .. Widgets.rich({ { text = "  \194\183  ", tone = "dim" } }) .. claim
end

-- Draws one item `top` below the canvas's top.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@return number
function Items.draw(block, top, left, width)
  local row = rows.take()
  local right = Canvas.buttons(block.buttons or {}, left + width, top, HEIGHT) - left - 12
  row:ClearAllPoints()
  row:SetPoint("TOPLEFT", Canvas.content(), "TOPLEFT", left, -top)
  row:SetSize(width, HEIGHT)
  row.link, row.itemName = block.link or "", block.name or ""
  showIcon(row, block.id or 0)
  Widgets.span(row.name, row, TEXT_LEFT, right, 6)
  row.name:SetText(block.link or "")
  Widgets.span(row.claim, row, TEXT_LEFT, right, 25)
  row.claim:SetText(secondLine(block))
  return HEIGHT
end
