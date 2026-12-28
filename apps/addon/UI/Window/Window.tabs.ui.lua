-- The tabs under the title: one word each, the one in use in ivory with a brass line under it.
local _, ns = ...
---@class UIWindowTabs
local Tabs = ns.module("UI.Window.Tabs")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIViews
local Views = ns.module("UI.Views")

---@class RaidNightTabButton: RaidNightLabelButton
---@field line ForeverTexture under the tab in use
---@field glow ForeverTexture under the mouse
---@field ring ForeverTexture[] around the tab the tour asks for
---@field on boolean

local COLOR = Style.COLOR
---@type RaidNightRGBA
local NONE = { 0, 0, 0, 0 }
local HEIGHT, TOP = 22, 33

---@type table<RaidNightTab, RaidNightTabButton>
local buttons = {}

---@param frame ForeverFrame
---@param tab RaidNightTabSpec
---@param left number
---@param onPick fun(id: RaidNightTab)
---@return RaidNightTabButton
local function create(frame, tab, left, onPick)
  ---@type RaidNightTabButton
  local button = CreateFrame("Button", nil, frame)
  button.on = false
  button.label = Widgets.fontString(button, "GameFontHighlight", COLOR.muted, "CENTER")
  button.label:SetPoint("CENTER", button, "CENTER", 0, 0)
  button.label:SetText(tab.label)
  button:SetSize(math.ceil(button.label:GetStringWidth() or 30) + 20, HEIGHT)
  button:SetPoint("TOPLEFT", frame, "TOPLEFT", left, -TOP)
  button.glow = Widgets.texture(button, "BACKGROUND", COLOR.hover)
  button.glow:SetAllPoints(button)
  button.glow:Hide()
  button.ring = Widgets.outline(button, NONE, "BORDER")
  button.line = Widgets.texture(button, "ARTWORK", COLOR.brass)
  button.line:SetPoint("BOTTOMLEFT", button, "BOTTOMLEFT", 0, 0)
  button.line:SetPoint("BOTTOMRIGHT", button, "BOTTOMRIGHT", 0, 0)
  button.line:SetHeight(2)
  button:SetScript("OnEnter", function(self)
    self.glow:Show()
  end)
  button:SetScript("OnLeave", function(self)
    self.glow:Hide()
  end)
  button:SetScript("OnClick", function()
    onPick(tab.id)
  end)
  return button
end

-- `onPick(id)` is called with the id of a clicked tab.
---@param frame ForeverFrame
---@param onPick fun(id: RaidNightTab)
function Tabs.build(frame, onPick)
  local left = Style.PAD - 10
  for i = 1, #Views.TABS do
    local tab = Views.TABS[i]
    buttons[tab.id] = create(frame, tab, left, onPick)
    left = left + buttons[tab.id]:GetWidth() + 2
  end
end

-- Marks the tab in use. The Test tab is there only with `hasTest`. `wanted` is the tab the tour asks for: when
-- it is another one than the tab in use, it gets a brass frame.
---@param current RaidNightTab
---@param hasTest boolean
---@param wanted RaidNightTab|string|nil
function Tabs.mark(current, hasTest, wanted)
  for i = 1, #Views.TABS do
    local tab = Views.TABS[i]
    local button = buttons[tab.id]
    local on = tab.id == current
    button.on = on
    button:SetShown(hasTest or not tab.testOnly)
    Widgets.textColor(button.label, on and COLOR.ivory or COLOR.muted)
    button.line:SetShown(on)
    Widgets.paint(button.ring, (tab.id == wanted and not on) and COLOR.brass or NONE)
  end
end
