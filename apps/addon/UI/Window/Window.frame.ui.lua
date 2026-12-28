-- The window itself: where it sits, its background, the title with the status beside it, and the close button.
-- A player can drag it, and it stays where it was left. It is as high as what it shows, from its top down.
local _, ns = ...
---@class UIWindowFrame
local Frame = ns.module("UI.Window.Frame")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type CoreStore
local Store = ns.module("Core.Store")

---@type string
local NAME = "RaidNightWindow"
local COLOR = Style.COLOR
---@type ForeverFrame
local window
---@type ForeverFontString
local statusText

-- Hangs the window by its top left corner, so that a change of height moves its bottom edge and nothing else.
---@param frame ForeverFrame
---@return number? left
---@return number? top
local function hangByTopLeft(frame)
  local left, top = frame:GetLeft(), frame:GetTop()
  if type(left) ~= "number" or type(top) ~= "number" then
    return nil
  end
  frame:ClearAllPoints()
  frame:SetPoint("TOPLEFT", UIParent, "BOTTOMLEFT", left, top)
  return left, top
end

---@param frame ForeverFrame
local function savePosition(frame)
  frame:StopMovingOrSizing()
  local left, top = hangByTopLeft(frame)
  if left then
    Store.set("position", { "TOPLEFT", "BOTTOMLEFT", left, top })
  end
end

---@param frame ForeverFrame
local function place(frame)
  local saved = Store.setting("position")
  if type(saved) == "table" and type(saved[1]) == "string" then
    frame:SetPoint(saved[1], UIParent, saved[2] or saved[1], tonumber(saved[3]) or 0, tonumber(saved[4]) or 0)
    hangByTopLeft(frame) -- a place saved by an older version may hang by its middle
  else
    frame:SetPoint("TOP", UIParent, "TOP", 0, -140)
  end
end

---@return ForeverFrame
local function shell()
  ---@type ForeverFrame
  local frame = CreateFrame("Frame", NAME, UIParent)
  frame:SetSize(Style.WIDTH, Style.HEADER + Style.PAD)
  frame:SetFrameStrata("HIGH")
  frame:SetClampedToScreen(true)
  frame:EnableMouse(true)
  frame:SetMovable(true)
  frame:RegisterForDrag("LeftButton")
  frame:SetScript("OnDragStart", frame.StartMoving)
  frame:SetScript("OnDragStop", savePosition)
  place(frame)
  return frame
end

---@param frame ForeverFrame
local function background(frame)
  Widgets.texture(frame, "BACKGROUND", COLOR.page):SetAllPoints(frame)
  Widgets.outline(frame, COLOR.frame)
  local rule = Widgets.texture(frame, "BORDER", COLOR.line)
  rule:SetPoint("TOPLEFT", frame, "TOPLEFT", 1, -(Style.HEADER - 9))
  rule:SetPoint("TOPRIGHT", frame, "TOPRIGHT", -1, -(Style.HEADER - 9))
  rule:SetHeight(1)
end

---@param frame ForeverFrame
---@param close ForeverButton
local function title(frame, close)
  local titleText = Widgets.fontString(frame, "GameFontNormalLarge", COLOR.ivory)
  titleText:SetPoint("TOPLEFT", frame, "TOPLEFT", Style.PAD, -12)
  titleText:SetText("Raid Night")
  statusText = Widgets.fontString(frame, "GameFontHighlightSmall", COLOR.muted)
  local room = Style.WIDTH - Style.PAD - (titleText:GetStringWidth() or 0) - 12 - (close:GetWidth() + 18)
  Widgets.after(statusText, titleText, 12, room, 2)
end

-- The line beside the title: the plan and its next boss.
---@param text string
function Frame.setStatus(text)
  statusText:SetText(text)
end

---@param frame ForeverFrame
---@return RaidNightLabelButton
local function closeButton(frame)
  ---@type RaidNightLabelButton
  local close = CreateFrame("Button", nil, frame)
  close:SetSize(22, 22)
  close:SetPoint("TOPRIGHT", frame, "TOPRIGHT", -8, -8)
  local glow = Widgets.texture(close, "BACKGROUND", COLOR.hover)
  glow:SetAllPoints(close)
  glow:Hide()
  close.label = Widgets.fontString(close, "GameFontNormalLarge", COLOR.muted, "CENTER")
  close.label:SetPoint("CENTER", close, "CENTER", 0, 1)
  close.label:SetText("\195\151") -- the multiplication sign, which every font of the game has
  close:SetScript("OnEnter", function()
    glow:Show()
    Widgets.textColor(close.label, COLOR.ivory)
  end)
  close:SetScript("OnLeave", function()
    glow:Hide()
    Widgets.textColor(close.label, COLOR.muted)
  end)
  close:SetScript("OnClick", function()
    frame:Hide()
  end)
  return close
end

---@return ForeverFrame
function Frame.create()
  window = shell()
  background(window)
  title(window, closeButton(window))
  return window
end

-- Makes the window as high as its header and `height` of content, up to the highest it may be. What does not
-- fit scrolls.
---@param height number
function Frame.fit(height)
  window:SetHeight(math.min(Style.MAX_HEIGHT, Style.HEADER + height + Style.PAD))
end

-- Called once the contents are in place: the window starts hidden, and Escape closes it like the game's own.
---@param frame ForeverFrame
---@param onShow fun()
function Frame.finish(frame, onShow)
  frame:SetScript("OnShow", onShow)
  frame:Hide()
  if type(UISpecialFrames) == "table" then
    tinsert(UISpecialFrames, NAME)
  end
end
