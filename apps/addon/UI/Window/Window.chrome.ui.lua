-- The window's metal: the frame of brass lines around it, the studs on three corners, the emblem that overlaps
-- the fourth, the bands behind the title and the tabs, and the ground everything stands on. All of it is solid
-- colour, two-colour gradients and the addon's own pictures: nothing here needs a picture of a frame.
local _, ns = ...
---@class UIWindowChrome
---@field EMBLEM number
local Chrome = ns.module("UI.Window.Chrome")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type ServicesApi
local Api = ns.module("Services.Api")

Chrome.EMBLEM = 76

local COLOR = Style.COLOR

-- The frame: every ring is a rectangle that reaches a little less far out than the one behind it.
---@param frame ForeverFrame
local function rings(frame)
  for index, ring in ipairs(Style.RINGS) do
    Paint.rect(frame, "BACKGROUND", index - 8, ring[2], -Api.snap(frame, ring[1]))
  end
end

-- A band across the window, `top` below its top edge and `height` high.
---@param frame ForeverFrame
---@param colors RaidNightRGBA[]
---@param top number
---@param height number
---@return ForeverTexture
local function band(frame, colors, top, height)
  local texture = frame:CreateTexture(nil, "BACKGROUND", nil, 0)
  Api.gradient(texture, colors[1], colors[2])
  texture:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, -top)
  texture:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, -top)
  texture:SetHeight(height)
  return texture
end

-- A line across the window, `top` below its top edge and `line` thick.
---@param frame ForeverFrame
---@param color RaidNightRGBA
---@param top number
---@param line number
local function rule(frame, color, top, line)
  local texture = frame:CreateTexture(nil, "BACKGROUND", nil, 1)
  texture:SetColorTexture(color[1], color[2], color[3], color[4] or 1)
  texture:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, -top)
  texture:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, -top)
  texture:SetHeight(line)
end

---@param frame ForeverFrame
local function bands(frame)
  local title, line = Api.snap(frame, Style.TITLE), Api.lineWidth(frame)
  local tabs = Api.snap(frame, Style.TITLE + Style.TABS) - title
  band(frame, Style.TITLE_BAND, 0, title)
  rule(frame, { 1, 0.925, 0.706, 0.14 }, 0, line)
  rule(frame, { 0.831, 0.702, 0.42, 0.4 }, title - line * 2, line)
  rule(frame, COLOR.black, title - line, line)
  band(frame, Style.TAB_BAND, title, tabs)
  rule(frame, COLOR.line, title + tabs - line * 2, line)
  rule(frame, COLOR.black, title + tabs - line, line)
end

-- The studs sit on the corners of the frame, and the emblem over the top left one. They are drawn on a frame of
-- their own above the window's contents, so that nothing of a view covers them.
---@param frame ForeverFrame
local function ornaments(frame)
  local above = CreateFrame("Frame", nil, frame)
  above:SetAllPoints(frame)
  above:SetFrameLevel(frame:GetFrameLevel() + 20)
  local reach = Style.RINGS[1][1] - 3
  for _, corner in ipairs({ { "TOPRIGHT", 1, 1 }, { "BOTTOMLEFT", -1, -1 }, { "BOTTOMRIGHT", 1, -1 } }) do
    local stud = Paint.picture(above, "OVERLAY", "stud", 14)
    stud:SetPoint("CENTER", frame, corner[1], corner[2] * reach, corner[3] * reach)
  end
  local emblem = Paint.picture(above, "OVERLAY", "emblem", Chrome.EMBLEM)
  emblem:SetPoint("TOPLEFT", frame, "TOPLEFT", -18, 18)
end

-- The ground of the views. It starts right under the tabs, in the colour the tab in use ends with.
---@param frame ForeverFrame
local function ground(frame)
  local texture = frame:CreateTexture(nil, "BACKGROUND", nil, -2)
  Api.gradient(texture, Style.BODY[1], Style.BODY[2])
  texture:SetPoint("TOPLEFT", frame, "TOPLEFT", 0, -Api.snap(frame, Style.TITLE + Style.TABS))
  texture:SetPoint("BOTTOMRIGHT", frame, "BOTTOMRIGHT", 0, 0)
end

---@param frame ForeverFrame
function Chrome.dress(frame)
  rings(frame)
  ground(frame)
  bands(frame)
  ornaments(frame)
end
