-- The window's one button: as wide as its label, with a look at rest, under the mouse, pressed and switched off.
-- Every button in the window is this one, so how a button behaves is decided here and nowhere else.
local _, ns = ...
---@class UIWindowButton
---@field PAD number
---@field MIN_WIDTH number
local Button = ns.module("UI.Window.Button")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")

---@class RaidNightUiButton: RaidNightLabelButton
---@field fill ForeverTexture
---@field edges ForeverTexture[] the hairline around it; thick and bright on the button the tour asks for
---@field action RaidNightAction|false never nil, so the strict mock can tell a field from a misspelled method
---@field style RaidNightButtonStyle
---@field marked boolean
---@field over boolean the mouse is on it
---@field held boolean the mouse button is down on it

Button.PAD = 10
Button.MIN_WIDTH = 44

local COLOR = Style.COLOR
---@type RaidNightRGBA
local NONE = { 0, 0, 0, 0 }

---@param button RaidNightUiButton
---@param look RaidNightButtonLook
---@return RaidNightRGBA
local function fillOf(button, look)
  if button.held then
    return look.down
  end
  return button.over and look.hover or look.fill
end

---@param button RaidNightUiButton
---@param look RaidNightButtonLook
---@return RaidNightRGBA
local function edgeOf(button, look)
  if button.marked then
    -- brass, or ivory around a button that is brass itself
    return button.style == "commit" and COLOR.ivory or COLOR.brass
  end
  return look.edge or NONE
end

-- Gives the button the colours of its state.
---@param button RaidNightUiButton
local function paint(button)
  local look = Style.BUTTON[button.style]
  Widgets.fill(button.fill, fillOf(button, look))
  Widgets.paint(button.edges, edgeOf(button, look))
  Widgets.thicken(button.edges, button.marked and 2 or 1)
  local lit = button.over and button.style == "ghost"
  Widgets.textColor(button.label, lit and COLOR.ivory or look.text)
  -- dark text on a light button has no shadow: the font's own would smear it
  local shadow = look.text == COLOR.ink and 0 or 1
  button.label:SetShadowOffset(shadow, -shadow)
  button.label:SetPoint("CENTER", button, "CENTER", 0, button.held and -1 or 0)
end

---@param button RaidNightUiButton
---@param field "over"|"held"
---@param value boolean
---@return fun()
local function setter(button, field, value)
  return function()
    button[field] = value
    if field == "over" and not value then
      button.held = false
    end
    paint(button)
  end
end

-- `onClick(button)` is called for a click on a button that is switched on.
---@param parent ForeverFrame
---@param onClick fun(button: RaidNightUiButton)
---@return RaidNightUiButton
function Button.create(parent, onClick)
  ---@type RaidNightUiButton
  local button = CreateFrame("Button", nil, parent)
  button:SetHeight(Style.BUTTON_HEIGHT)
  button.fill = Widgets.texture(button, "BORDER", NONE)
  button.fill:SetAllPoints(button)
  button.edges = Widgets.outline(button, NONE, "ARTWORK")
  button.label = Widgets.fontString(button, "GameFontHighlight", nil, "CENTER")
  button.action, button.style, button.marked, button.over, button.held = false, "quiet", false, false, false
  button:SetScript("OnEnter", setter(button, "over", true))
  button:SetScript("OnLeave", setter(button, "over", false))
  button:SetScript("OnMouseDown", setter(button, "held", true))
  button:SetScript("OnMouseUp", setter(button, "held", false))
  button:SetScript("OnClick", onClick)
  return button
end

-- Makes the button say and do what `spec` says. Returns its width, which follows its label.
---@param button RaidNightUiButton
---@param spec RaidNightButton
---@param small boolean? the smaller text of the guide's links
---@return number
function Button.set(button, spec, small)
  button.action = spec.action or false
  button.style = spec.style or "quiet"
  button.marked = spec.marked == true
  button.label:SetFontObject(small and "GameFontHighlightSmall" or "GameFontHighlight")
  button.label:SetText(spec.text)
  local width = math.max(Button.MIN_WIDTH, math.ceil(button.label:GetStringWidth() or 0) + Button.PAD * 2)
  button:SetWidth(width)
  button:SetEnabled(not spec.disabled)
  button:SetAlpha(spec.disabled and Style.DISABLED_ALPHA or 1)
  paint(button)
  return width
end
