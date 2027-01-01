-- The tabs under the title: boxes of one width, each with its picture, its word and sometimes a count. A tab grows
-- when its count needs the room. The one in use is lit and runs into the view under it. Which tabs there are is the
-- view's to say (Views.tabs).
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
---@field rim ForeverTexture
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
local LEFT, GAP, TOP, ICON, PAD = 21, 4, Style.TITLE + 12, 14, 10
---@type table<boolean, { edge: RaidNightRGBA, fill: RaidNightRGBA[], text: RaidNightRGBA }>
local LOOK = {
  [true] = {
    edge = { 0.788, 0.659, 0.361 },
    fill = { { 0.29, 0.235, 0.122 }, Style.BODY[1] },
    text = COLOR.gold,
  },
  [false] = {
    edge = { 0.29, 0.267, 0.227 },
    fill = { { 0.165, 0.149, 0.125 }, { 0.102, 0.094, 0.082 } },
    text = COLOR.muted,
  },
}

---@type RaidNightTabButton[]
local buttons = {}
---@type ForeverFrame
local window
---@type fun(id: RaidNightTab)
local pick

-- Puts a rectangle `inset` inside the tab's top and sides, and `bottom` above its bottom edge.
---@param button RaidNightTabButton
---@param texture ForeverTexture
---@param inset number
---@param bottom number
local function place(button, texture, inset, bottom)
  texture:ClearAllPoints()
  texture:SetPoint("TOPLEFT", button, "TOPLEFT", inset, -inset)
  texture:SetPoint("BOTTOMRIGHT", button, "BOTTOMRIGHT", -inset, bottom)
end

-- The tab's rectangles, one inside the other: a tab has no bottom line. Under the tabs run a brass line and a black
-- one (Window.chrome). A tab stands on them. The one in use covers both: its brass sides end on the brass line, so
-- that they are one line around the corner, and only its fill goes on into the view.
---@param button RaidNightTabButton
---@param width number
local function shape(button, width)
  local line = Api.lineWidth(button)
  local over = button.on and line or 0
  local height = Api.snap(button, Style.TITLE + Style.TABS) - Api.snap(button, TOP)
  button:SetSize(width, height - (button.on and 0 or line * 2))
  place(button, button.rim, 0, over * 2)
  place(button, button.edge, line, over)
  place(button, button.fill, line * 2, 0)
  place(button, button.glow, line * 2, 0)
end

---@return RaidNightTabButton
local function create()
  ---@type RaidNightTabButton
  local button = CreateFrame("Button", nil, window)
  button.on, button.id = false, false
  button.rim = button:CreateTexture(nil, "BACKGROUND", nil, 0)
  button.edge = button:CreateTexture(nil, "BACKGROUND", nil, 1)
  button.fill = button:CreateTexture(nil, "BACKGROUND", nil, 2)
  button.glow = button:CreateTexture(nil, "BACKGROUND", nil, 3)
  Paint.fill(button.rim, COLOR.black)
  Paint.fill(button.glow, COLOR.hover)
  button.glow:Hide()
  button.icon = button:CreateTexture(nil, "ARTWORK")
  button.icon:SetSize(ICON, ICON)
  button.label = Widgets.fontString(button, "tab", COLOR.muted)
  button.pill = Pieces.pill(button)
  button.ring = Widgets.outline(button, NONE, "OVERLAY")
  Widgets.thicken(button.ring, Widgets.whole(button, 2))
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

-- How much room the picture, the word and the count of a tab take, each with the gap beside it.
---@param button RaidNightTabButton
---@param tab RaidNightShownTab
---@return number iconRoom
---@return number words
---@return number pillRoom
local function measure(button, tab)
  local count = tab.count or 0
  local iconRoom = tab.icon and ICON + 5 or 0
  local pillRoom = count > 0 and Pieces.setPill(button.pill, tostring(count)) + 5 or 0
  return iconRoom, math.ceil(button.label:GetStringWidth() or 0), pillRoom
end

-- The width of each tab. They share the room evenly, up to Tabs.WIDTH. A tab that needs more than its share gets
-- what it needs, and the others share what is left. When all of them together need too much, each gives up a little.
---@param needs number[]
---@param room number
---@return number[]
local function share(needs, room)
  local sum = 0
  for _, need in ipairs(needs) do
    sum = sum + need
  end
  local squeeze = math.max(0, math.ceil((sum - room) / math.max(1, #needs)))
  ---@type number[]
  local widths = {}
  local open, each, settled = #needs, 0, false
  while not settled do
    settled = true
    each = math.min(Tabs.WIDTH, math.floor(room / math.max(1, open)))
    for index, need in ipairs(needs) do
      if not widths[index] and need - squeeze > each then
        widths[index] = need - squeeze
        room, open, settled = room - widths[index], open - 1, false
      end
    end
  end
  for index = 1, #needs do
    widths[index] = widths[index] or each
  end
  return widths
end

-- Puts the picture, the word and the count side by side in the middle of the tab.
---@param button RaidNightTabButton
---@param tab RaidNightShownTab
---@param width number
local function arrange(button, tab, width)
  button.icon:SetShown(tab.icon ~= nil)
  button.pill:SetShown((tab.count or 0) > 0)
  local iconRoom, words, pillRoom = measure(button, tab)
  local left = math.max(4, math.floor((width - iconRoom - words - pillRoom) / 2))
  button.icon:SetPoint("LEFT", button, "LEFT", left, 0)
  left = left + iconRoom
  button.label:ClearAllPoints()
  button.label:SetPoint("LEFT", button, "LEFT", left, 0)
  Widgets.middle(button.pill, button, left + words + 5)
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

-- Shows these tabs, all of one width unless one needs more, and lights the one in use. `wanted` is the tab the tour
-- asks for: when it is another one than the tab in use, it gets a bright frame.
---@param tabs RaidNightShownTab[]
---@param current RaidNightTab
---@param wanted RaidNightTab|string|nil
function Tabs.show(tabs, current, wanted)
  local room = Style.WIDTH - LEFT - 13 - (#tabs - 1) * GAP
  ---@type number[]
  local needs = {}
  for index, tab in ipairs(tabs) do
    buttons[index] = buttons[index] or create()
    dress(buttons[index], tab, tab.id == current, tab.id == wanted)
    local iconRoom, words, pillRoom = measure(buttons[index], tab)
    needs[index] = iconRoom + words + pillRoom + PAD * 2
  end
  local left = LEFT
  for index, width in ipairs(share(needs, room)) do
    local button = buttons[index]
    local from = Api.snap(button, left)
    shape(button, Api.snap(button, left + width) - from)
    button:ClearAllPoints()
    button:SetPoint("TOPLEFT", window, "TOPLEFT", from, -Api.snap(button, TOP))
    arrange(button, tabs[index], width)
    button:Show()
    left = left + width + GAP
  end
  for index = #tabs + 1, #buttons do
    buttons[index]:Hide()
  end
end
