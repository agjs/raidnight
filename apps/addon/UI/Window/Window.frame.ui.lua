-- The window itself: where it sits, the title with the line under it, and the close button. A player can drag it,
-- and it stays where it was left. It is as high as what it shows, from its top down. Window.chrome.ui.lua draws
-- its metal.
local _, ns = ...
---@class UIWindowFrame
local Frame = ns.module("UI.Window.Frame")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type UIWindowChrome
local Chrome = ns.module("UI.Window.Chrome")
---@type UIWindowButton
local Button = ns.module("UI.Window.Button")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreStore
local Store = ns.module("Core.Store")

---@type string
local NAME = "RaidNightWindow"
local COLOR = Style.COLOR
-- The title stands to the right of the emblem.
local TITLE_LEFT = Chrome.EMBLEM - 18 + 16
---@type ForeverFrame
local window
---@type ForeverFontString
local statusText

-- Hangs the window by its top left corner, so that a change of height moves its bottom edge and nothing else. The
-- corner is put on a pixel: everything in the window is placed in whole pixels from there.
---@param frame ForeverFrame
---@return number? left
---@return number? top
local function hangByTopLeft(frame)
  local left, top = frame:GetLeft(), frame:GetTop()
  if type(left) ~= "number" or type(top) ~= "number" then
    return nil
  end
  left, top = Api.snap(frame, left), Api.snap(frame, top)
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
  else
    frame:SetPoint("TOP", UIParent, "TOP", 0, -120)
  end
  hangByTopLeft(frame) -- it may hang by its middle: a new window does, and a place saved by an older version
end

---@return ForeverFrame
local function shell()
  ---@type ForeverFrame
  local frame = CreateFrame("Frame", NAME, UIParent)
  frame:SetSize(Api.snap(frame, Style.WIDTH), Style.HEADER + Style.PAD)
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
---@param close ForeverButton
local function title(frame, close)
  local titleText = Widgets.fontString(frame, "title", COLOR.gold)
  titleText:SetPoint("TOPLEFT", frame, "TOPLEFT", TITLE_LEFT, -11)
  titleText:SetText("Raid Night")
  statusText = Widgets.fontString(frame, "sub", { 0.725, 0.698, 0.627 })
  Widgets.span(statusText, frame, TITLE_LEFT, Style.WIDTH - close:GetWidth() - 28, 35)
end

-- The line under the title: the plan and its next boss.
---@param text string
function Frame.setStatus(text)
  statusText:SetText(text)
end

-- The close button is a button like the others, in red, with a cross drawn on it.
---@param frame ForeverFrame
---@return RaidNightUiButton
local function closeButton(frame)
  local close = Button.create(frame, function()
    frame:Hide()
  end)
  Button.set(close, { text = "", style = "close" })
  close:SetSize(close:GetHeight(), close:GetHeight())
  close:SetPoint("TOPRIGHT", frame, "TOPRIGHT", -Api.snap(close, 16), -Api.snap(close, 17))
  local cross = Paint.picture(close, "OVERLAY", "close", 14, Style.BUTTON.close.text)
  cross:SetPoint("CENTER", close, "CENTER", 0, 0)
  return close
end

---@return ForeverFrame
function Frame.create()
  window = shell()
  Chrome.dress(window)
  title(window, closeButton(window))
  return window
end

-- Makes the window as high as its header and `height` of content, up to the highest it may be. What does not
-- fit scrolls.
---@param height number
function Frame.fit(height)
  window:SetHeight(Api.snap(window, math.min(Style.MAX_HEIGHT, Style.HEADER + height + Style.PAD)))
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
