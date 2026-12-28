-- The window itself: where it sits, its background, title and close button. A player can drag it, and it stays
-- where it was left.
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
---@type ForeverFontString
local titleText

---@param frame ForeverFrame
local function savePosition(frame)
  frame:StopMovingOrSizing()
  local point, _, relativePoint, left, top = frame:GetPoint()
  Store.set("position", { point, relativePoint, left, top })
end

---@param frame ForeverFrame
local function place(frame)
  local saved = Store.setting("position")
  if type(saved) == "table" and type(saved[1]) == "string" then
    frame:SetPoint(saved[1], UIParent, saved[2] or saved[1], tonumber(saved[3]) or 0, tonumber(saved[4]) or 0)
  else
    frame:SetPoint("CENTER", UIParent, "CENTER", 0, 0)
  end
end

---@return ForeverFrame
local function shell()
  ---@type ForeverFrame
  local frame = CreateFrame("Frame", NAME, UIParent)
  frame:SetSize(Style.WIDTH, Style.HEIGHT)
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
  Widgets.texture(frame, "BACKGROUND", Style.COLOR.page):SetAllPoints(frame)
  local edge = Widgets.texture(frame, "BORDER", Style.COLOR.edge)
  edge:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, -64)
  edge:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, -64)
  edge:SetHeight(1)
end

---@param frame ForeverFrame
local function title(frame)
  titleText = Widgets.fontString(frame, "GameFontNormalLarge")
  titleText:SetPoint("TOPLEFT", frame, "TOPLEFT", Style.PAD, -14)
  titleText:SetText("Raid Night")
  Widgets.textColor(titleText, Style.COLOR.ivory)
end

-- The title says so while test mode is on, whatever the window shows below it.
---@param testing boolean
function Frame.markTesting(testing)
  titleText:SetText(testing and "Raid Night: test mode" or "Raid Night")
  Widgets.textColor(titleText, testing and Style.COLOR.brass or Style.COLOR.ivory)
end

---@param frame ForeverFrame
local function closeButton(frame)
  ---@type RaidNightLabelButton
  local close = CreateFrame("Button", nil, frame)
  close:SetSize(24, 24)
  close:SetPoint("TOPRIGHT", frame, "TOPRIGHT", -8, -8)
  close.label = Widgets.fontString(close, "GameFontNormalLarge")
  close.label:SetPoint("CENTER", close, "CENTER", 0, 0)
  close.label:SetText("x")
  Widgets.textColor(close.label, Style.COLOR.muted)
  close:SetScript("OnClick", function()
    frame:Hide()
  end)
end

---@return ForeverFrame
function Frame.create()
  local frame = shell()
  background(frame)
  title(frame)
  closeButton(frame)
  return frame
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
