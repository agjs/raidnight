-- The panel that takes the list's place to paste a plan or copy a report: a hint, a text box and two buttons.
local _, ns = ...
---@class UIWindowTextPanel
local TextPanel = ns.module("UI.Window.TextPanel")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowRows
local Rows = ns.module("UI.Window.Rows")
---@type UIWindowActions
local Actions = ns.module("UI.Window.Actions")

---@alias RaidNightPanelMode "import"|"export"
local COLOR = Style.COLOR

---@type ForeverFrame
local panel
---@type ForeverEditBox
local editBox
---@type ForeverFontString
local hintText
---@type RaidNightLabelButton
local confirmButton
---@type RaidNightPanelMode?
local mode -- "import" or "export" while the panel is open

-- The open mode, or nil when the panel is closed.
---@return RaidNightPanelMode?
function TextPanel.mode()
  return mode
end

function TextPanel.close()
  mode = nil
  panel:Hide()
  Rows.setShown(true)
  editBox:ClearFocus()
end

---@param openMode RaidNightPanelMode
---@param text string?
---@param hint string
---@param buttonLabel string
function TextPanel.open(openMode, text, hint, buttonLabel)
  mode = openMode
  Rows.setShown(false)
  panel:Show()
  hintText:SetText(hint)
  confirmButton.label:SetText(buttonLabel)
  editBox:SetText(text or "")
  editBox:SetFocus()
  if openMode == "export" then
    editBox:HighlightText()
  end
end

---@return string
function TextPanel.text()
  return editBox:GetText() or ""
end

---@param hint string
function TextPanel.setHint(hint)
  hintText:SetText(hint)
end

local function buildHint()
  hintText = Widgets.fontString(panel, "GameFontHighlight")
  hintText:SetPoint("TOPLEFT", panel, "TOPLEFT", 0, 0)
  hintText:SetWidth(Style.WIDTH - Style.PAD * 2)
  hintText:SetJustifyH("LEFT")
  Widgets.textColor(hintText, COLOR.ivory)
end

---@param box ForeverScrollFrame
local function buildEditBox(box)
  editBox = CreateFrame("EditBox", nil, box)
  editBox:SetMultiLine(true)
  editBox:SetAutoFocus(false)
  editBox:SetMaxLetters(0)
  editBox:SetFontObject("ChatFontNormal")
  -- a multi-line edit box grows with its text, but needs a size to start from or it shows nothing
  editBox:SetSize(Style.WIDTH - Style.PAD * 2 - 8, Style.HEIGHT - 76 - Style.PAD - 80)
  editBox:SetTextInsets(6, 6, 6, 6)
  editBox:SetScript("OnEscapePressed", TextPanel.close)
  box:SetScrollChild(editBox)
end

local function buildBox()
  ---@type ForeverScrollFrame
  local box = CreateFrame("ScrollFrame", nil, panel)
  box:SetPoint("TOPLEFT", panel, "TOPLEFT", 0, -40)
  box:SetPoint("BOTTOMRIGHT", panel, "BOTTOMRIGHT", 0, 40)
  Widgets.texture(box, "BACKGROUND", COLOR.well):SetAllPoints(box)
  Widgets.wheelScroll(box)
  buildEditBox(box)
  box:SetScript("OnMouseDown", function()
    editBox:SetFocus()
  end)
end

local function buildConfirm()
  confirmButton = CreateFrame("Button", nil, panel)
  confirmButton:SetSize(150, 28)
  confirmButton:SetPoint("BOTTOMLEFT", panel, "BOTTOMLEFT", 0, 0)
  Widgets.texture(confirmButton, "BACKGROUND", COLOR.button):SetAllPoints(confirmButton)
  confirmButton.label = Widgets.fontString(confirmButton, "GameFontHighlight")
  confirmButton.label:SetPoint("CENTER", confirmButton, "CENTER", 0, 0)
  Widgets.textColor(confirmButton.label, COLOR.ink)
  confirmButton:SetScript("OnClick", Actions.confirmText)
end

local function buildCancel()
  ---@type RaidNightLabelButton
  local cancel = CreateFrame("Button", nil, panel)
  cancel:SetSize(80, 28)
  cancel:SetPoint("BOTTOMLEFT", panel, "BOTTOMLEFT", 162, 0)
  cancel.label = Widgets.fontString(cancel, "GameFontHighlight")
  cancel.label:SetPoint("LEFT", cancel, "LEFT", 0, 0)
  cancel.label:SetText("Cancel")
  Widgets.textColor(cancel.label, COLOR.muted)
  cancel:SetScript("OnClick", Actions.cancelText)
end

---@param frame ForeverFrame
function TextPanel.build(frame)
  panel = CreateFrame("Frame", nil, frame)
  panel:SetPoint("TOPLEFT", frame, "TOPLEFT", Style.PAD, -76)
  panel:SetPoint("BOTTOMRIGHT", frame, "BOTTOMRIGHT", -Style.PAD, Style.PAD)
  panel:Hide()
  buildHint()
  buildBox()
  buildConfirm()
  buildCancel()
end
