-- The panel that takes the view's place to paste a plan or copy a report: one line that says what to do, a text
-- box that shows when it has the keyboard, and two buttons.
local _, ns = ...
---@class UIWindowTextPanel
local TextPanel = ns.module("UI.Window.TextPanel")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowButton
local Button = ns.module("UI.Window.Button")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type UIWindowActions
local Actions = ns.module("UI.Window.Actions")

---@alias RaidNightPanelMode "import"|"export"
local COLOR = Style.COLOR
local HINT_HEIGHT, BUTTON_ROW = 26, 38

---@type ForeverFrame
local panel
---@type ForeverEditBox
local editBox
---@type ForeverFontString
local hintText
---@type ForeverFontString
local placeholder
---@type ForeverTexture[]
local boxEdges
---@type RaidNightUiButton
local confirmButton
---@type RaidNightUiButton
local cancelButton
---@type RaidNightPanelMode?
local mode -- "import" or "export" while the panel is open
---@type string
local confirmLabel = ""

-- The open mode, or nil when the panel is closed.
---@return RaidNightPanelMode?
function TextPanel.mode()
  return mode
end

function TextPanel.close()
  mode = nil
  panel:Hide()
  Canvas.setShown(true)
  editBox:ClearFocus()
end

-- The two buttons under the box. `marked` is true when the tour asks for the first one.
---@param marked boolean?
function TextPanel.mark(marked)
  local width = Button.set(confirmButton, { text = confirmLabel, style = "primary", marked = marked })
  Button.set(cancelButton, { text = "Cancel" })
  cancelButton:SetPoint("BOTTOMLEFT", panel, "BOTTOMLEFT", width + 6, 0)
  cancelButton:SetShown(mode == "import")
end

---@param openMode RaidNightPanelMode
---@param text string?
---@param hint string
---@param buttonLabel string
function TextPanel.open(openMode, text, hint, buttonLabel)
  mode = openMode
  confirmLabel = buttonLabel
  Canvas.setShown(false)
  panel:Show()
  TextPanel.setHint(hint)
  TextPanel.mark(false)
  editBox:SetText(text or "")
  placeholder:SetShown((text or "") == "")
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

-- Where the panel starts below the window's top: lower while the guide of test mode is shown.
---@param top number
function TextPanel.setTop(top)
  panel:SetPoint("TOPLEFT", panel:GetParent(), "TOPLEFT", Api.snap(panel, Style.PAD), -Api.snap(panel, top))
end

---@param box ForeverScrollFrame
local function buildEditBox(box)
  editBox = CreateFrame("EditBox", nil, box)
  editBox:SetMultiLine(true)
  editBox:SetAutoFocus(false)
  editBox:SetMaxLetters(0)
  editBox:SetFontObject("ChatFontNormal")
  -- a multi-line edit box grows with its text, but needs a size to start from or it shows nothing
  editBox:SetSize(Style.INNER - 2, Style.PANEL_HEIGHT - HINT_HEIGHT - BUTTON_ROW)
  editBox:SetTextInsets(8, 8, 8, 8)
  editBox:SetScript("OnEscapePressed", Actions.cancelText)
  editBox:SetScript("OnTextChanged", function(self)
    placeholder:SetShown((self:GetText() or "") == "")
  end)
  -- the box shows that it has the keyboard: a brass line around it
  editBox:SetScript("OnEditFocusGained", function()
    Widgets.paint(boxEdges, COLOR.brass)
  end)
  editBox:SetScript("OnEditFocusLost", function()
    Widgets.paint(boxEdges, COLOR.line)
  end)
  box:SetScrollChild(editBox)
end

local function buildBox()
  ---@type ForeverScrollFrame
  local box = CreateFrame("ScrollFrame", nil, panel)
  box:SetPoint("TOPLEFT", panel, "TOPLEFT", 0, -Api.snap(box, HINT_HEIGHT))
  box:SetPoint("BOTTOMRIGHT", panel, "BOTTOMRIGHT", 0, Api.snap(box, BUTTON_ROW))
  Widgets.texture(box, "BACKGROUND", COLOR.well):SetAllPoints(box)
  boxEdges = Widgets.outline(box, COLOR.line)
  placeholder = Widgets.fontString(box, "body", COLOR.dim)
  placeholder:SetPoint("TOPLEFT", box, "TOPLEFT", 9, -9)
  placeholder:SetText("The text shows here once you paste it.")
  Widgets.wheelScroll(box)
  buildEditBox(box)
  box:SetScript("OnMouseDown", function()
    editBox:SetFocus()
  end)
end

---@param frame ForeverFrame
function TextPanel.build(frame)
  panel = CreateFrame("Frame", nil, frame)
  Widgets.place(panel, frame, Style.PAD, Style.HEADER, Style.INNER, Style.PANEL_HEIGHT)
  panel:Hide()
  hintText = Widgets.fontString(panel, "body", COLOR.ivory)
  Widgets.span(hintText, panel, 0, Style.INNER, 2)
  buildBox()
  confirmButton = Button.create(panel, Actions.confirmText)
  confirmButton:SetPoint("BOTTOMLEFT", panel, "BOTTOMLEFT", 0, 0)
  cancelButton = Button.create(panel, Actions.cancelText)
end
