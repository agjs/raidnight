-- The tabs under the title: boxes of one width, each with its picture, its word and sometimes a count. The one
-- in use is lit and runs into the view under it. Which tabs there are is the view's to say (Views.tabs).
local _, ns = ...
---@class UIWindowTabs
---@field WIDTH number
local Tabs = ns.module("UI.Window.Tabs")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type UIWindowPieces
local Pieces = ns.module("UI.Window.Pieces")
---@type ServicesApi
local Api = ns.module("Services.Api")

---@class RaidNightTabButton: RaidNightLabelButton
---@field edge ForeverTexture
---@field fill ForeverTexture
---@field glow ForeverTexture under the mouse
---@field icon ForeverTexture
---@field pill RaidNightPillFrame
---@field ring ForeverTexture[] around the tab the tour asks for
---@field id RaidNightTab|false
---@field on boolean

Tabs.WIDTH = 102

local COLOR = Style.COLOR
---@type RaidNightRGBA
local NONE = { 0, 0, 0, 0 }
local LEFT, GAP, TOP, ICON = 21, 4, Style.TITLE + 12, 14
---@type table<boolean, { edge: RaidNightRGBA, fill: RaidNightRGBA[], text: RaidNightRGBA, height: number }>
local LOOK = {
  [true] = {
    edge = { 0.788, 0.659, 0.361 },
    fill = { { 0.29, 0.235, 0.122 }, Style.BODY[1] },
    text = COLOR.gold,
    height = Style.TABS - 12,
  },
  [false] = {
    edge = { 0.29, 0.267, 0.227 },
    fill = { { 0.165, 0.149, 0.125 }, { 0.102, 0.094, 0.082 } },
    text = COLOR.muted,
    height = Style.TABS - 14,
  },
}

---@type RaidNightTabButton[]
local buttons = {}
---@type ForeverFrame
local window
---@type fun(id: RaidNightTab)
local pick

-- A rectangle that reaches the tab's bottom edge and stays `inset` inside the other three: a tab has no bottom line.
---@param button RaidNightTabButton
---@param level integer
---@param inset number
---@return ForeverTexture
local function layer(button, level, inset)
  local texture = button:CreateTexture(nil, "BACKGROUND", nil, level)
  texture:SetPoint("TOPLEFT", button, "TOPLEFT", inset, -inset)
  texture:SetPoint("BOTTOMRIGHT", button, "BOTTOMRIGHT", -inset, 0)
  return texture
end

---@return RaidNightTabButton
local function create()
  ---@type RaidNightTabButton
  local button = CreateFrame("Button", nil, window)
  button.on, button.id = false, false
  Paint.fill(layer(button, 0, 0), COLOR.black)
  button.edge = layer(button, 1, 1)
  button.fill = layer(button, 2, 2)
  button.glow = layer(button, 3, 2)
  Paint.fill(button.glow, COLOR.hover)
  button.glow:Hide()
  button.icon = button:CreateTexture(nil, "ARTWORK")
  button.icon:SetSize(ICON, ICON)
  button.label = Widgets.fontString(button, "tab", COLOR.muted)
  button.pill = Pieces.pill(button)
  button.ring = Widgets.outline(button, NONE, "OVERLAY")
  Widgets.thicken(button.ring, 2)
  button:SetScript("OnEnter", function(self)
    self.glow:Show()
  end)
  button:SetScript("OnLeave", function(self)
    self.glow:Hide()
  end)
  button:SetScript("OnClick", function(self)
    if self.id then
      pick(self.id)
    end
  end)
  return button
end

-- `onPick(id)` is called with the id of a clicked tab.
---@param frame ForeverFrame
---@param onPick fun(id: RaidNightTab)
function Tabs.build(frame, onPick)
  window, pick = frame, onPick
end

-- Puts the picture, the word and the count side by side in the middle of the tab.
---@param button RaidNightTabButton
---@param tab RaidNightShownTab
---@param width number
local function arrange(button, tab, width)
  local count = tab.count or 0
  button.icon:SetShown(tab.icon ~= nil)
  button.pill:SetShown(count > 0)
  local iconRoom = tab.icon and ICON + 5 or 0
  local pillRoom = count > 0 and Pieces.setPill(button.pill, tostring(count)) + 5 or 0
  local words = math.ceil(button.label:GetStringWidth() or 0)
  local left = math.max(4, math.floor((width - iconRoom - words - pillRoom) / 2))
  button.icon:SetPoint("LEFT", button, "LEFT", left, 0)
  left = left + iconRoom
  button.label:ClearAllPoints()
  button.label:SetPoint("LEFT", button, "LEFT", left, 0)
  button.pill:SetPoint("LEFT", button, "LEFT", left + words + 5, 0)
end

---@param button RaidNightTabButton
---@param tab RaidNightShownTab
---@param on boolean
---@param wanted boolean the tour asks for this tab
local function dress(button, tab, on, wanted)
  local look = LOOK[on]
  button.on, button.id = on, tab.id
  Paint.fill(button.edge, look.edge)
  Api.gradient(button.fill, look.fill[1], look.fill[2])
  Widgets.textColor(button.label, look.text)
  button.label:SetText(tab.label)
  if tab.icon then
    button.icon:SetTexture(Api.texturePath(tab.icon))
    Paint.tint(button.icon, look.text)
  end
  Widgets.paint(button.ring, (wanted and not on) and COLOR.bright or NONE)
end

-- Shows these tabs, all of one width, and lights the one in use. `wanted` is the tab the tour asks for: when it
-- is another one than the tab in use, it gets a bright frame.
---@param tabs RaidNightShownTab[]
---@param current RaidNightTab
---@param wanted RaidNightTab|string|nil
function Tabs.show(tabs, current, wanted)
  local room = Style.WIDTH - LEFT - 13 - (#tabs - 1) * GAP
  local width = math.min(Tabs.WIDTH, math.floor(room / math.max(1, #tabs)))
  for index, tab in ipairs(tabs) do
    buttons[index] = buttons[index] or create()
    local button, on = buttons[index], tab.id == current
    dress(button, tab, on, tab.id == wanted)
    button:SetSize(width, LOOK[on].height)
    button:ClearAllPoints()
    button:SetPoint("TOPLEFT", window, "TOPLEFT", LEFT + (index - 1) * (width + GAP), -TOP)
    arrange(button, tab, width)
    button:Show()
  end
  for index = #tabs + 1, #buttons do
    buttons[index]:Hide()
  end
end
