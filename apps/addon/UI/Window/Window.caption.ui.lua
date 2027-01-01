-- The first line of a tab: a small heading in capitals, and at its right how many are here over a bar, or a few
-- words of status after a small light.
local _, ns = ...
---@class UIWindowCaption
local Caption = ns.module("UI.Window.Caption")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type UIWindowPieces
local Pieces = ns.module("UI.Window.Pieces")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type ServicesApi
local Api = ns.module("Services.Api")

---@class RaidNightCaptionFrame: ForeverFrame
---@field cap ForeverFontString
---@field status ForeverFontString
---@field light ForeverTexture
---@field here ForeverFontString
---@field missing ForeverFontString
---@field bar RaidNightBarFrame

local COLOR = Style.COLOR
local GAP = Style.GAP

---@type { take: (fun(): RaidNightCaptionFrame), rest: fun() }
local captions
---@return RaidNightCaptionFrame
local function createCaption()
  ---@type RaidNightCaptionFrame
  local frame = CreateFrame("Frame", nil, Canvas.content())
  frame.cap = Widgets.fontString(frame, "cap", COLOR.brass)
  frame.status = Widgets.fontString(frame, "sub", COLOR.muted, "RIGHT")
  frame.light = Paint.picture(frame, "ARTWORK", "gem", 11, COLOR.green)
  frame.here = Widgets.fontString(frame, "button", COLOR.bright)
  frame.missing = Widgets.fontString(frame, "sub", COLOR.muted, "RIGHT")
  frame.bar = Pieces.bar(frame)
  frame.bar:SetPoint("TOPRIGHT", frame, "TOPRIGHT", -Api.lineWidth(frame), -Api.snap(frame, 19))
  frame.here:SetPoint("TOPLEFT", frame.bar, "TOPLEFT", 0, 18)
  frame.missing:SetPoint("TOPRIGHT", frame.bar, "TOPRIGHT", 0, 18)
  return frame
end

function Caption.build()
  captions = Widgets.pool(createCaption)
end

function Caption.rest()
  captions.rest()
end

-- How many are here: the two counts over the bar.
---@param frame RaidNightCaptionFrame
---@param bar RaidNightAttendance?
local function fillBar(frame, bar)
  frame.bar:SetShown(bar ~= nil)
  frame.here:SetText(bar and (bar.here .. " of " .. bar.of .. " here") or "")
  frame.missing:SetText(bar and ((bar.of - bar.here) .. " missing") or "")
  if bar then
    Pieces.setBar(frame.bar, bar.of > 0 and bar.here / bar.of or 0)
  end
end

-- A few words at the right, after a small light when they have a tone.
---@param frame RaidNightCaptionFrame
---@param status RaidNightPart?
local function fillStatus(frame, status)
  local lit = status ~= nil and status.tone ~= nil
  frame.light:SetShown(lit)
  frame.status:SetText(status and status.text or "")
  frame.status:SetPoint("TOPRIGHT", frame, "TOPRIGHT", 0, -2)
  if lit then
    frame.light:SetPoint("RIGHT", frame.status, "RIGHT", -(math.ceil(frame.status:GetStringWidth() or 0) + 6), 0)
  end
end

---@param frame RaidNightCaptionFrame
---@param block RaidNightBlock
---@param width number
local function fillCaption(frame, block, width)
  fillBar(frame, block.bar)
  fillStatus(frame, block.status)
  local room = width - (block.bar and Pieces.BAR_WIDTH + 16 or 0)
  Widgets.span(frame.cap, frame, 0, room, block.bar and 12 or 4)
  frame.cap:SetText(Widgets.caps(block.text))
end

-- Draws a tab's first line `top` below the canvas's top. Returns its height with the gap under it.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@return number
function Caption.draw(block, top, left, width)
  local frame = captions.take()
  local height = block.bar and 30 or 20
  Widgets.place(frame, Canvas.content(), left, top, width, height)
  fillCaption(frame, block, width)
  return height + GAP
end
