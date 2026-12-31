-- The window's one button: as wide as its label, with a look at rest, under the mouse, pressed and switched off.
-- Every button in the window is this one, so how a button behaves is decided here and nowhere else.
-- It is drawn as rectangles one inside the other: a black rim, a line of metal, a dark line, then a glossy fill.
local _, ns = ...
---@class UIWindowButton
---@field PAD number
---@field MIN_WIDTH number
local Button = ns.module("UI.Window.Button")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")

---@class RaidNightUiButton: RaidNightLabelButton
---@field rim ForeverTexture
---@field edge ForeverTexture the line of metal inside the rim
---@field dark ForeverTexture
---@field halves ForeverTexture[] the glossy fill
---@field gloss ForeverTexture a line of light under the top edge
---@field shade ForeverTexture lighter under the mouse, darker while pressed
---@field ring ForeverTexture[] a bright line around the button the tour asks for
---@field action RaidNightAction|false never nil, so the strict mock can tell a field from a misspelled method
---@field style RaidNightButtonStyle
---@field marked boolean
---@field over boolean the mouse is on it
---@field held boolean the mouse button is down on it

Button.PAD = 14
Button.MIN_WIDTH = 40

local COLOR = Style.COLOR
---@type RaidNightRGBA
local NONE = { 0, 0, 0, 0 }

-- What the mouse does to the button: a little light under it, a little dark while it is pressed.
---@param button RaidNightUiButton
local function react(button)
  local look = Style.BUTTON[button.style]
  Paint.fill(button.shade, button.held and COLOR.pressed or (button.over and COLOR.hover or NONE))
  local lit = button.over and not look.fill
  Widgets.textColor(button.label, lit and COLOR.ivory or look.text)
  button.label:SetPoint("CENTER", button, "CENTER", 0, button.held and -1 or 0)
end

-- Gives the button the look of its style.
---@param button RaidNightUiButton
local function dress(button)
  local look = Style.BUTTON[button.style]
  local filled = look.fill ~= nil
  for _, texture in ipairs({ button.rim, button.edge, button.dark, button.halves[1], button.halves[2] }) do
    texture:SetShown(filled)
  end
  button.gloss:SetShown(filled and button.style ~= "off")
  if look.fill then
    Paint.fill(button.edge, look.edge or NONE)
    Paint.gloss(button.halves, look.fill)
  end
  Widgets.paint(button.ring, button.marked and COLOR.bright or NONE)
  react(button)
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
    react(button)
  end
end

---@param button RaidNightUiButton
local function addLayers(button)
  button.rim = Paint.rect(button, "BACKGROUND", 0, COLOR.black)
  button.edge = Paint.rect(button, "BACKGROUND", 1, NONE, 1)
  button.dark = Paint.rect(button, "BACKGROUND", 2, { 0, 0, 0, 0.55 }, 2)
  button.halves = Paint.halves(button, "BACKGROUND", 3, 3)
  button.gloss = button:CreateTexture(nil, "BORDER")
  button.gloss:SetColorTexture(1, 0.94, 0.77, 0.2)
  button.gloss:SetPoint("TOPLEFT", button, "TOPLEFT", 3, -3)
  button.gloss:SetPoint("TOPRIGHT", button, "TOPRIGHT", -3, -3)
  button.gloss:SetHeight(1)
  button.shade = Paint.rect(button, "ARTWORK", 0, NONE, 1)
  button.ring = Widgets.outline(button, NONE, "OVERLAY")
  Widgets.thicken(button.ring, 2)
end

-- `onClick(button)` is called for a click on a button that is switched on.
---@param parent ForeverFrame
---@param onClick fun(button: RaidNightUiButton)
---@return RaidNightUiButton
function Button.create(parent, onClick)
  ---@type RaidNightUiButton
  local button = CreateFrame("Button", nil, parent)
  button:SetHeight(Style.BUTTON_HEIGHT)
  addLayers(button)
  button.label = Widgets.fontString(button, "button", nil, "CENTER")
  button.action, button.style, button.marked, button.over, button.held = false, "quiet", false, false, false
  button:SetScript("OnEnter", setter(button, "over", true))
  button:SetScript("OnLeave", setter(button, "over", false))
  button:SetScript("OnMouseDown", setter(button, "held", true))
  button:SetScript("OnMouseUp", setter(button, "held", false))
  button:SetScript("OnClick", onClick)
  return button
end

-- Gives the button its words, and the size they need. Returns its width.
---@param button RaidNightUiButton
---@param text string
---@param small boolean
---@return number
local function size(button, text, small)
  Widgets.setStyle(button.label, small and "buttonSmall" or "button")
  button.label:SetText(text)
  local pad = small and Button.PAD - 3 or Button.PAD
  local width = math.max(Button.MIN_WIDTH, math.ceil(button.label:GetStringWidth() or 0) + pad * 2)
  button:SetSize(width, small and Style.SMALL_BUTTON or Style.BUTTON_HEIGHT)
  return width
end

-- Makes the button say and do what `spec` says. Returns its width, which follows its label. `small` is the
-- button at the end of a list's line, and a link of the guide.
---@param button RaidNightUiButton
---@param spec RaidNightButton
---@param small boolean?
---@return number
function Button.set(button, spec, small)
  button.action = spec.action or false
  button.style = spec.style or "quiet"
  button.marked = spec.marked == true
  local width = size(button, spec.text, small == true)
  button:SetEnabled(not spec.disabled)
  button:SetAlpha(spec.disabled and Style.DISABLED_ALPHA or 1)
  dress(button)
  return width
end
