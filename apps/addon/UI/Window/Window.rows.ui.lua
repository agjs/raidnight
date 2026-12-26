-- The scrolling list of rows. Row frames are made once and reused: a redraw changes text and positions.
local _, ns = ...
---@class UIWindowRows
local Rows = ns.module("UI.Window.Rows")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowActions
local Actions = ns.module("UI.Window.Actions")

---@class RaidNightRowButton: ForeverButton
---@field text ForeverFontString
---@field right ForeverFontString
---@field fill ForeverTexture
---@field action RaidNightAction|false never nil, so the strict mock can tell a field from a misspelled method

local COLOR = Style.COLOR
local WIDTH = Style.WIDTH - Style.PAD * 2

---@type ForeverScrollFrame
local scroll
---@type ForeverFrame
local content
---@type RaidNightRowButton[]
local rowFrames = {}

---@param frame ForeverFrame
function Rows.build(frame)
  scroll = CreateFrame("ScrollFrame", nil, frame)
  scroll:SetPoint("TOPLEFT", frame, "TOPLEFT", Style.PAD, -76)
  scroll:SetPoint("BOTTOMRIGHT", frame, "BOTTOMRIGHT", -Style.PAD, Style.PAD)
  Widgets.wheelScroll(scroll)
  content = CreateFrame("Frame", nil, scroll)
  content:SetSize(WIDTH, 1)
  scroll:SetScrollChild(content)
end

---@param shown boolean
function Rows.setShown(shown)
  if shown then
    scroll:Show()
  else
    scroll:Hide()
  end
end

function Rows.scrollToTop()
  scroll:SetVerticalScroll(0)
end

---@return RaidNightRowButton
local function create()
  ---@type RaidNightRowButton
  local row = CreateFrame("Button", nil, content)
  row.text = Widgets.fontString(row, "GameFontHighlight")
  row.text:SetPoint("TOPLEFT", row, "TOPLEFT", 0, -2)
  row.text:SetJustifyH("LEFT")
  row.text:SetJustifyV("TOP")
  row.right = Widgets.fontString(row, "GameFontHighlight")
  row.right:SetPoint("TOPRIGHT", row, "TOPRIGHT", 0, -2)
  row.right:SetJustifyH("RIGHT")
  row.fill = Widgets.texture(row, "BACKGROUND", COLOR.button)
  row.fill:SetAllPoints(row)
  row.action = false
  row:SetScript("OnClick", function(self)
    Actions.run(self.action)
  end)
  return row
end

---@param index number
---@return RaidNightRowButton
local function rowFrame(index)
  local row = rowFrames[index]
  if not row then
    row = create()
    rowFrames[index] = row
  end
  return row
end

---@param spec RaidNightRow
---@return number
local function textWidth(spec)
  if spec.right then
    return WIDTH * 0.62
  end
  return spec.kind == "action" and (WIDTH - 20) or WIDTH
end

---@param row RaidNightRowButton
---@param kind RaidNightRowKind
local function paint(row, kind)
  if kind == "action" then
    row.fill:Show()
    Widgets.textColor(row.text, COLOR.ink)
    row.text:SetPoint("TOPLEFT", row, "TOPLEFT", 10, -6)
  else
    row.fill:Hide()
    Widgets.textColor(row.text, kind == "heading" and COLOR.brass or (kind == "note" and COLOR.muted or COLOR.ivory))
    row.text:SetPoint("TOPLEFT", row, "TOPLEFT", 0, -2)
  end
  Widgets.textColor(row.right, COLOR.ivory)
end

---@param row RaidNightRowButton
---@param kind RaidNightRowKind
---@return number
local function rowHeight(row, kind)
  local height = Style.ROW[kind] or Style.ROW.line
  if kind == "note" then
    -- a note may wrap: give it the height its text needs
    height = math.max(height, (row.text:GetStringHeight() or 0) + 6)
  end
  return height
end

-- Fills one row frame from a row, places it `top` below the start, and returns where the next one goes.
---@param row RaidNightRowButton
---@param spec RaidNightRow
---@param top number
---@return number
local function fill(row, spec, top)
  local kind = spec.kind
  row.action = kind == "action" and spec.action or false
  row:EnableMouse(kind == "action")
  row.text:SetWidth(textWidth(spec))
  row.text:SetText(spec.text or "")
  row.right:SetText(spec.right or "")
  paint(row, kind)
  local height = rowHeight(row, kind)
  row:SetSize(WIDTH, height)
  row:ClearAllPoints()
  row:SetPoint("TOPLEFT", content, "TOPLEFT", 0, -top)
  row:Show()
  return top + height + (kind == "action" and 4 or 0)
end

---@param rows RaidNightRow[]
function Rows.draw(rows)
  local top = 0
  for i = 1, #rows do
    top = fill(rowFrame(i), rows[i], top)
  end
  for i = #rows + 1, #rowFrames do
    rowFrames[i]:Hide()
  end
  content:SetSize(WIDTH, math.max(top, 1))
end
