-- Where an interface object is and how big: its anchors, its size, and for text the size its words need.
-- tools/mock/widgets.lua adds these to what every object can do.
local context = require("mock.context")
local metrics = require("mock.metrics")

local regions = {}
local IMPL = {}

-- SetPoint in the forms the client takes: (point), (point, x, y), (point, to, x, y), (point, to, toPoint, x, y).
---@return table entry { point, to, toPoint, left, top }
local function anchor(point, first, second, third, fourth)
  if type(first) ~= "table" then
    return { point = point, toPoint = point, left = first or 0, top = second or 0 }
  end
  if type(second) == "string" then
    return { point = point, to = first, toPoint = second, left = third or 0, top = fourth or 0 }
  end
  return { point = point, to = first, toPoint = point, left = second or 0, top = third or 0 }
end

function IMPL.SetPoint(self, point, ...)
  local entry = anchor(point, ...)
  for index, old in ipairs(self._points) do
    if old.point == point then
      self._points[index] = entry
      return
    end
  end
  table.insert(self._points, entry)
end

function IMPL.ClearAllPoints(self)
  self._points = {}
end

function IMPL.SetAllPoints(self, target)
  self._points = {
    { point = "TOPLEFT", to = target or nil, toPoint = "TOPLEFT", left = 0, top = 0 },
    { point = "BOTTOMRIGHT", to = target or nil, toPoint = "BOTTOMRIGHT", left = 0, top = 0 },
  }
end

function IMPL.GetPoint(self, index)
  local entry = self._points[index or 1]
  if not entry then
    return nil
  end
  return entry.point, entry.to, entry.toPoint, entry.left, entry.top
end

function IMPL.SetSize(self, width, height)
  self._width, self._height = width, height
end

function IMPL.SetWidth(self, width)
  self._width = width
end

function IMPL.SetHeight(self, height)
  self._height = height
end

---@return string text
---@return number size
local function shownText(self)
  return metrics.plain(rawget(self, "_text")), rawget(self, "_fontSize") or metrics.font(self._font or nil).size
end

function IMPL.GetUnboundedStringWidth(self)
  return metrics.width(shownText(self))
end

function IMPL.GetStringWidth(self)
  local natural = IMPL.GetUnboundedStringWidth(self)
  local width = self._width
  return (width and width > 0) and math.min(natural, width) or natural
end

function IMPL.GetStringHeight(self)
  local text, size = shownText(self)
  local width = self._width
  local wraps = self._set.SetWordWrap == nil or self._set.SetWordWrap[1] ~= false
  if text == "" or not width or width <= 0 or not wraps then
    return size
  end
  local lines, spacing = metrics.lines(text, size, width), self._set.SetSpacing
  return lines * size + (lines - 1) * (spacing and spacing[1] or 0)
end

function IMPL.GetWidth(self)
  local width = self._width
  if (not width or width == 0) and self._kind == "FontString" then
    return IMPL.GetStringWidth(self)
  end
  return width or 0
end

function IMPL.GetHeight(self)
  local height = self._height
  if (not height or height == 0) and self._kind == "FontString" then
    return IMPL.GetStringHeight(self)
  end
  return height or 0
end

-- Where the game says a frame is, for one that hangs on the screen by a single anchor: enough for a window.
local SHARE = { LEFT = 0, CENTER = 0.5, RIGHT = 1, TOP = 1, BOTTOM = 0 }

---@param point string
---@return number across, number up
local function shares(point)
  local across = point:find("LEFT") and 0 or (point:find("RIGHT") and 1 or 0.5)
  local up = point:find("TOP") and SHARE.TOP or (point:find("BOTTOM") and SHARE.BOTTOM or 0.5)
  return across, up
end

---@return number left, number top
local function screenPlace(self)
  local entry = self._points[1]
  if not entry then
    return 0, 0
  end
  local screen = context.state.screen
  local toAcross, toUp = shares(entry.toPoint)
  local across, up = shares(entry.point)
  local width, height = self._width or 0, self._height or 0
  local left = toAcross * screen[1] + entry.left - across * width
  local top = toUp * screen[2] + entry.top + (1 - up) * height
  return left, top
end

function IMPL.GetLeft(self)
  return (screenPlace(self))
end

function IMPL.GetTop(self)
  return (select(2, screenPlace(self)))
end

-- Adds the methods above to the table of what the mock does for a method.
function regions.install(methods)
  for name, method in pairs(IMPL) do
    methods[name] = method
  end
end

return regions
