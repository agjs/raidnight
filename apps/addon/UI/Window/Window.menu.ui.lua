-- A long list to pick one thing from: the box that shows what is chosen, and the list that a click on it opens.
-- The list lies over the window and may reach past its end. A pick closes it, and so does a click anywhere else.
-- There is one box on a view at most.
local _, ns = ...
---@class UIWindowMenu
local Menu = ns.module("UI.Window.Menu")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type UIWindowActions
local Actions = ns.module("UI.Window.Actions")
---@type ServicesApi
local Api = ns.module("Services.Api")

---@class RaidNightChooserBox: RaidNightLabelButton
---@field shade ForeverTexture lighter under the mouse

---@class RaidNightMenuRow: RaidNightLabelButton
---@field shade ForeverTexture lighter under the mouse, brass on the one that is chosen
---@field chosen boolean
---@field action RaidNightAction|false

local COLOR = Style.COLOR
local MAX_WIDTH, PAD, INDENT, ROW, EDGE = 256, 10, 24, 17, 6
---@type RaidNightRGBA
local NONE = { 0, 0, 0, 0 }
---@type RaidNightRGBA
local CHOSEN = { 0.349, 0.275, 0.118 }

---@type RaidNightChooserBox
local box
---@type ForeverFrame
local list
---@type ForeverFrame under the list and over everything else: a click on it closes the list
local outside
---@type { take: (fun(): RaidNightMenuRow), rest: fun() }
local rows
---@type RaidNightChoice[]
local choices = {}
---@type boolean the view being drawn has a box
local used = false

function Menu.close()
  if list then
    list:Hide()
    outside:Hide()
  end
end

-- An arrow that points down, out of lines that grow shorter.
---@param frame RaidNightChooserBox
local function addArrow(frame)
  local line = Widgets.whole(frame, 1)
  for step = 0, 4 do
    local part = Widgets.texture(frame, "ARTWORK", COLOR.gold)
    part:SetSize((9 - step * 2) * line, line)
    part:SetPoint("TOP", frame, "TOPRIGHT", -15, -(11 + step) * line)
  end
end

---@param frame RaidNightChooserBox|RaidNightMenuRow
---@param rest fun(): RaidNightRGBA its shade without the mouse on it
local function shadeOnHover(frame, rest)
  frame:SetScript("OnEnter", function()
    Paint.fill(frame.shade, COLOR.hover)
  end)
  frame:SetScript("OnLeave", function()
    Paint.fill(frame.shade, rest())
  end)
end

---@return RaidNightMenuRow
local function createRow()
  ---@type RaidNightMenuRow
  local row = CreateFrame("Button", nil, list)
  row.shade = Paint.rect(row, "BACKGROUND", 0, NONE)
  row.label = Widgets.fontString(row, "small", COLOR.ivory)
  row.action, row.chosen = false, false
  shadeOnHover(row, function()
    return row.chosen and CHOSEN or NONE
  end)
  row:SetScript("OnClick", function(self)
    if self.action then
      Menu.close()
      Actions.run(self.action)
    end
  end)
  return row
end

---@param row RaidNightMenuRow
---@param choice RaidNightChoice
---@param top number
---@param width number
local function fillRow(row, choice, top, width)
  row.action, row.chosen = choice.action or false, choice.chosen == true
  row:SetEnabled(row.action ~= false)
  row.label:SetText(choice.text)
  Widgets.textColor(row.label, row.action and (row.chosen and COLOR.gold or COLOR.ivory) or COLOR.brass)
  Widgets.span(row.label, row, row.action and INDENT or PAD, width - PAD, 3)
  Paint.fill(row.shade, row.chosen and CHOSEN or NONE)
  Widgets.place(row, list, 1, top, width - 2, ROW)
end

-- Opens the list under the box, as wide as the box and as high as what it holds.
local function open()
  local width = box:GetWidth()
  for index, choice in ipairs(choices) do
    fillRow(rows.take(), choice, EDGE + (index - 1) * ROW, width)
  end
  rows.rest()
  list:SetSize(width, #choices * ROW + EDGE * 2)
  outside:Show()
  list:Show()
end

local function buildBox()
  ---@type RaidNightChooserBox
  box = CreateFrame("Button", nil, Canvas.content())
  box:SetFrameLevel(Canvas.content():GetFrameLevel() + 4)
  local line, look = Api.lineWidth(box), Style.BUTTON.quiet
  Paint.rect(box, "BACKGROUND", 0, COLOR.black)
  Paint.rect(box, "BACKGROUND", 1, look.edge --[[@as RaidNightRGBA]], line)
  Paint.gloss(Paint.halves(box, "BACKGROUND", 2, line * 2), look.fill --[[@as RaidNightRGBA[] ]])
  box.shade = Paint.rect(box, "ARTWORK", 0, NONE, line)
  box.label = Widgets.fontString(box, "strong", COLOR.bright)
  addArrow(box)
  shadeOnHover(box, function()
    return NONE
  end)
  box:SetScript("OnClick", open)
  box:Hide()
end

---@param frame ForeverFrame the window: inside the canvas the list would be cut off where the view ends
local function buildList(frame)
  outside = CreateFrame("Frame", nil, frame)
  outside:SetFrameStrata("DIALOG")
  outside:SetFrameLevel(1)
  outside:SetAllPoints(UIParent)
  outside:EnableMouse(true)
  outside:EnableMouseWheel(true) -- or the view would move away under the list
  outside:SetScript("OnMouseDown", Menu.close)
  outside:SetScript("OnHide", Menu.close)
  list = CreateFrame("Frame", nil, frame)
  list:SetFrameStrata("DIALOG")
  list:SetFrameLevel(10)
  list:SetPoint("TOPLEFT", box, "BOTTOMLEFT", 0, -1)
  list:SetClampedToScreen(true)
  list:EnableMouse(true)
  Paint.rect(list, "BACKGROUND", 0, COLOR.black)
  Paint.rect(list, "BACKGROUND", 1, COLOR.line, Api.lineWidth(list))
  Paint.rect(list, "BACKGROUND", 2, COLOR.well, Api.lineWidth(list) * 2)
  rows = Widgets.pool(createRow)
end

---@param frame ForeverFrame the window
function Menu.build(frame)
  buildBox()
  buildList(frame)
  Menu.close()
end

-- Draws the box of a block from `left` to `right` (both from the canvas's left edge), in the middle of `height`.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param right number
---@param height number
function Menu.chooser(block, top, left, right, height)
  used, choices = true, block.choices or {}
  local width = math.min(MAX_WIDTH, right - left)
  Widgets.place(box, Canvas.content(), left, top + (height - Style.BUTTON_HEIGHT) / 2, width, Style.BUTTON_HEIGHT)
  Widgets.span(box.label, box, PAD, width - 28, 7)
  box.label:SetText(block.text or "")
  box:Show()
end

-- A view was drawn: without a box on it, the box and its list go away.
function Menu.rest()
  if not used then
    box:Hide()
    Menu.close()
  end
  used = false
end
