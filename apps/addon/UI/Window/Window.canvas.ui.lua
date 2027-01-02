-- The part of the window a view is drawn on: it scrolls when a view is taller than the window may be. It also
-- hands out the buttons of a view, which are made once and used again.
local _, ns = ...
---@class UIWindowCanvas
---@field GAP number between two buttons
local Canvas = ns.module("UI.Window.Canvas")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowButton
local Button = ns.module("UI.Window.Button")
---@type UIWindowActions
local Actions = ns.module("UI.Window.Actions")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type ServicesApi
local Api = ns.module("Services.Api")

Canvas.GAP = 6

---@type ForeverScrollFrame
local scroll
---@type ForeverFrame
local content
---@type ForeverTexture shows where the view is scrolled to, when it is taller than the window may be
local thumb
---@type number
local viewHeight, contentHeight = 1, 1
---@type number how far the view can be scrolled
local hidden = 0
---@type { take: (fun(): RaidNightUiButton), rest: fun() }
local buttons
---@type { take: (fun(): ForeverFrame), rest: fun() } what the parts of a switch stand in
local trays

-- Puts the thumb where the view is scrolled to, or hides it when everything fits.
local function placeThumb()
  thumb:SetShown(hidden > 0)
  if hidden > 0 then
    local length = math.max(24, viewHeight * viewHeight / contentHeight)
    local travel = (viewHeight - length) * math.min(1, (scroll:GetVerticalScroll() or 0) / hidden)
    thumb:SetHeight(length)
    thumb:SetPoint("TOPRIGHT", scroll, "TOPRIGHT", Style.PAD - 7, -travel)
  end
end

---@param frame ForeverFrame
function Canvas.build(frame)
  scroll = CreateFrame("ScrollFrame", nil, frame)
  Canvas.setTop(Style.HEADER)
  -- as wide as the panels are once they are on pixels: a little less, and their right border is cut off
  local pad = Api.snap(scroll, Style.PAD)
  local right = frame:GetWidth() - pad - Api.snap(scroll, Style.INNER)
  scroll:SetPoint("BOTTOMRIGHT", frame, "BOTTOMRIGHT", -right, pad)
  Widgets.wheelScroll(scroll, function()
    return hidden
  end)
  scroll:SetScript("OnVerticalScroll", placeThumb)
  thumb = Widgets.texture(frame, "ARTWORK", Style.COLOR.line)
  thumb:SetWidth(3)
  content = CreateFrame("Frame", nil, scroll)
  content:SetSize(Style.INNER, 1)
  scroll:SetScrollChild(content)
  buttons = Widgets.pool(function()
    local button = Button.create(content, function(button)
      Actions.run(button.action)
    end)
    -- above the rows they sit on, which take the mouse for their tooltips
    button:SetFrameLevel(content:GetFrameLevel() + 4)
    return button
  end)
  trays = Widgets.pool(function()
    local tray = CreateFrame("Frame", nil, content)
    tray:SetFrameLevel(content:GetFrameLevel() + 3)
    Paint.rect(tray, "BACKGROUND", 0, Style.TRAY.fill)
    Widgets.outline(tray, Style.TRAY.edge)
    return tray
  end)
end

-- The frame every block of a view is a child of.
---@return ForeverFrame
function Canvas.content()
  return content
end

-- Where the canvas starts below the window's top: lower while the guide of test mode is shown.
---@param top number
function Canvas.setTop(top)
  scroll:SetPoint("TOPLEFT", scroll:GetParent(), "TOPLEFT", Api.snap(scroll, Style.PAD), -Api.snap(scroll, top))
end

---@param shown boolean
function Canvas.setShown(shown)
  scroll:SetShown(shown)
end

function Canvas.scrollToTop()
  scroll:SetVerticalScroll(0)
end

---@class RaidNightButtonRow
---@field centred boolean?
---@field width number?
---@field fromLeft boolean?
---@field small boolean?
---@field joined boolean?
---@field stacked boolean? one over the other, each ending at the edge

-- Puts buttons one over the other, each ending at `edge`, the first one `top` below the canvas's top. Returns where
-- the widest one starts.
---@param specs RaidNightButton[]
---@param edge number
---@param top number
---@return number
local function stack(specs, edge, top)
  local left = edge
  for index, spec in ipairs(specs) do
    local button = buttons.take()
    local width = Button.set(button, spec)
    button:ClearAllPoints()
    local down = Api.snap(button, top + (index - 1) * (Style.BUTTON_HEIGHT + 6))
    button:SetPoint("TOPLEFT", content, "TOPLEFT", Api.snap(button, edge - width), -down)
    left = math.min(left, edge - width)
  end
  return left
end

-- Where a row of buttons `total` wide starts: ending at `edge`, in the middle, or starting at `edge`.
---@param how { centred: boolean?, width: number?, fromLeft: boolean? }
---@param edge number
---@param total number
---@return number
local function startOf(how, edge, total)
  if how.centred then
    return edge + ((how.width or Style.INNER) - total) / 2
  elseif how.fromLeft then
    return edge
  end
  return edge - total
end

-- Puts buttons side by side in a row that starts `top` below the canvas's top and is `height` high. The last one
-- ends at `edge`; with `how.centred` the row of them sits in the middle of `how.width` from `edge`, and with
-- `how.fromLeft` the first one starts at `edge`. `how.small` makes them the buttons of a list's line, and
-- `how.joined` puts them together without a gap in one tray, as the parts of a switch. With `how.stacked` they
-- stand one over the other. Returns where the first one starts.
---@param specs RaidNightButton[]
---@param edge number
---@param top number
---@param height number
---@param how RaidNightButtonRow?
---@return number
function Canvas.buttons(specs, edge, top, height, how)
  how = how or {}
  if how.stacked then
    return stack(specs, edge, top)
  end
  local gap = how.joined and 0 or Api.snap(content, Canvas.GAP)
  local taken, total = {}, 0
  for i = 1, #specs do
    taken[i] = buttons.take()
    total = total + Button.set(taken[i], specs[i], how.small) + (i > 1 and gap or 0)
  end
  local left = Api.snap(content, startOf(how, edge, total))
  local at = left
  for i = 1, #taken do
    taken[i]:ClearAllPoints()
    taken[i]:SetPoint("TOPLEFT", content, "TOPLEFT", at, -Api.snap(content, top + (height - taken[i]:GetHeight()) / 2))
    at = at + taken[i]:GetWidth() + gap
  end
  if how.joined then
    local tray = trays.take()
    tray:ClearAllPoints()
    tray:SetPoint("TOPLEFT", taken[1], "TOPLEFT", 0, 0)
    tray:SetPoint("BOTTOMRIGHT", taken[#taken], "BOTTOMRIGHT", 0, 0)
  end
  return left
end

-- A view was drawn: the buttons it did not need are hidden, and the canvas is as high as the view. `visible` is
-- how much of it the window shows at once, and `air` how much of its end is empty: nobody scrolls to see that.
---@param height number
---@param visible number
---@param air number?
function Canvas.finish(height, visible, air)
  buttons.rest()
  trays.rest()
  content:SetSize(Style.INNER, math.max(height, 1))
  viewHeight, contentHeight = math.max(visible, 1), math.max(height, 1)
  hidden = math.max(0, contentHeight - (air or 0) - viewHeight)
  if (scroll:GetVerticalScroll() or 0) > hidden then
    scroll:SetVerticalScroll(Api.snap(scroll, hidden))
  end
  placeThumb()
end
