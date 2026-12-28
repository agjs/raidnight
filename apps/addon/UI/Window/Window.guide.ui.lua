-- The guide of test mode: a strip under the tabs, on every tab, that says this is a test, where the tour stands
-- and what to press. Its one filled button plays what the game would do next.
local _, ns = ...
---@class UIWindowGuide
---@field HEIGHT number
local Guide = ns.module("UI.Window.Guide")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowButton
local Button = ns.module("UI.Window.Button")
---@type UIWindowActions
local Actions = ns.module("UI.Window.Actions")

Guide.HEIGHT = 56

local COLOR = Style.COLOR
local LINK_HEIGHT = 18

---@type ForeverFrame
local strip
---@type ForeverFontString
local tag
---@type ForeverFontString
local note
---@type ForeverFontString
local sentence
---@type { take: (fun(): RaidNightUiButton), rest: fun() }
local buttons

---@param frame ForeverFrame
function Guide.build(frame)
  strip = CreateFrame("Frame", nil, frame)
  strip:SetPoint("TOPLEFT", frame, "TOPLEFT", 1, -(Style.HEADER - 8))
  strip:SetPoint("TOPRIGHT", frame, "TOPRIGHT", -1, -(Style.HEADER - 8))
  strip:SetHeight(Guide.HEIGHT - 8)
  Widgets.texture(strip, "BACKGROUND", COLOR.guide):SetAllPoints(strip)
  Widgets.hairline(strip, "BOTTOM", COLOR.line)
  tag = Widgets.fontString(strip, "GameFontHighlightSmall", COLOR.brass)
  tag:SetPoint("TOPLEFT", strip, "TOPLEFT", Style.PAD - 1, -8)
  note = Widgets.fontString(strip, "GameFontHighlightSmall", COLOR.muted)
  sentence = Widgets.fontString(strip, "GameFontHighlight", COLOR.ivory)
  buttons = Widgets.pool(function()
    return Button.create(strip, function(button)
      Actions.run(button.action)
    end)
  end)
  strip:Hide()
end

-- Puts the links side by side at the strip's top right. Returns where the first one starts, from the right edge.
---@param links RaidNightButton[]
---@return number
local function placeLinks(links)
  local right = Style.PAD - 8
  for i = #links, 1, -1 do
    local button = buttons.take()
    local width = Button.set(button, links[i], true)
    button:SetHeight(LINK_HEIGHT)
    button:ClearAllPoints()
    button:SetPoint("TOPRIGHT", strip, "TOPRIGHT", -right, -4)
    right = right + width + 2
  end
  return right
end

---@param spec RaidNightButton?
---@return number width of the button with the space before it, or nothing without one
local function placePrimary(spec)
  if not spec then
    return 0
  end
  local button = buttons.take()
  local width = Button.set(button, spec)
  button:SetHeight(Style.BUTTON_HEIGHT - 2)
  button:ClearAllPoints()
  button:SetPoint("BOTTOMRIGHT", strip, "BOTTOMRIGHT", -(Style.PAD - 1), 5)
  return width + 12
end

-- Shows the guide, or hides the strip when there is none. Returns the height the strip takes of the window.
---@param guide RaidNightGuide?
---@return number
function Guide.show(guide)
  if not guide then
    strip:Hide()
    return 0
  end
  strip:Show()
  local left, width = Style.PAD - 1, Style.WIDTH - 2
  tag:SetText(guide.tag)
  note:SetText(guide.note)
  Widgets.after(note, tag, 10, width - left - (tag:GetStringWidth() or 0) - 10 - placeLinks(guide.links) - 8)
  sentence:SetText(guide.text)
  Widgets.span(sentence, strip, left, width - left - placePrimary(guide.primary), 27)
  buttons.rest()
  return Guide.HEIGHT
end
