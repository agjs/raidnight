-- The tabs under the title: underlined text, one for each view.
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
---@field line ForeverTexture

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
  button:SetSize(70, 24)
  button:SetPoint("TOPLEFT", frame, "TOPLEFT", left, -38)
  button.label = Widgets.fontString(button, "GameFontNormal")
  button.label:SetPoint("LEFT", button, "LEFT", 0, 0)
  button.label:SetText(tab.label)
  button.line = Widgets.texture(button, "ARTWORK", Style.COLOR.brass)
  button.line:SetPoint("BOTTOMLEFT", button, "BOTTOMLEFT", 0, -2)
  button.line:SetSize(math.max(24, button.label:GetStringWidth() or 24), 2)
  button:SetScript("OnClick", function()
    onPick(tab.id)
  end)
  return button
end

-- `onPick(id)` is called with the id of a clicked tab.
---@param frame ForeverFrame
---@param onPick fun(id: RaidNightTab)
function Tabs.build(frame, onPick)
  local left = Style.PAD
  for i = 1, #Views.TABS do
    local tab = Views.TABS[i]
    buttons[tab.id] = create(frame, tab, left, onPick)
    left = left + 78
  end
end

-- Marks the tab in use. The Test tab is there only while `testing`.
---@param current RaidNightTab
---@param testing boolean
function Tabs.mark(current, testing)
  for i = 1, #Views.TABS do
    local tab = Views.TABS[i]
    local button = buttons[tab.id]
    local on = tab.id == current
    button:SetShown(testing or not tab.testOnly)
    Widgets.textColor(button.label, on and Style.COLOR.brass or Style.COLOR.muted)
    button.line:SetShown(on)
  end
end
