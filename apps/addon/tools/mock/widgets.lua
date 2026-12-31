-- Frames and widgets: calling a method an interface object does not have is an error (tools/forever-widgets.lua).
-- An object remembers what it was told (its parent, anchors, size, text, and every other Set... call), so a test
-- can ask about it and tools/mock/dump.lua can write the whole window down for the previewer.
local context = require("mock.context")
local events = require("mock.events")

local widgets = {}

local METHODS = {}
for kind, names in pairs(require("forever-widgets")) do
  METHODS[kind] = {}
  for _, name in ipairs(names) do
    METHODS[kind][name] = true
  end
end
-- Methods the client has that its API export does not list (they are written in the game's own Lua, or the export
-- leaves the tooltip's own methods out).
for _, name in ipairs({ "AddLine", "GetItem", "SetOwner", "SetHyperlink" }) do
  METHODS.GameTooltip[name] = true
end

local function noop() end

-- What the mock really does for a method. Any other Set... or Enable... call is written down on the object, and
-- anything else that the client has is accepted and does nothing.
local IMPL = {
  Show = function(self)
    local was = self._shown
    self._shown = true
    if not was and self._scripts.OnShow then
      self._scripts.OnShow(self)
    end
  end,
  Hide = function(self)
    self._shown = false
  end,
  SetShown = function(self, shown)
    self._shown = shown and true or false
  end,
  IsShown = function(self)
    return self._shown
  end,
  SetScript = function(self, event, handler)
    self._scripts[event] = handler
  end,
  HookScript = function(self, event, handler)
    self._scripts[event] = handler
  end,
  GetScript = function(self, event)
    return self._scripts[event]
  end,
  RegisterEvent = events.register,
  SetText = function(self, text)
    self._text = text
    if self._kind == "EditBox" then
      self._set.HighlightText = nil
      if self._scripts.OnTextChanged then
        self._scripts.OnTextChanged(self, false)
      end
    end
  end,
  GetText = function(self)
    return rawget(self, "_text")
  end,
  GetParent = function(self)
    return self._parent or nil
  end,
  GetFrameLevel = function(self)
    local level = 0
    while self do
      if self._set.SetFrameLevel then
        return self._set.SetFrameLevel[1] + level
      end
      level, self = level + 1, self._parent
    end
    return level
  end,
  GetVerticalScroll = function(self)
    return rawget(self, "_scroll") or 0
  end,
  SetVerticalScroll = function(self, value)
    self._scroll = value
    if self._scripts.OnVerticalScroll then
      self._scripts.OnVerticalScroll(self, value)
    end
  end,
  -- how far the scroll child reaches below the frame, when a test gave the frame a height to show (`_view`)
  GetVerticalScrollRange = function(self)
    local child, view = self._scrollChild, rawget(self, "_view")
    if not child or not view then
      return 0
    end
    return math.max(0, (child._height or 0) - view)
  end,
  SetScrollChild = function(self, child)
    self._scrollChild = child
  end,
  Click = function(self)
    if not self._disabled and self._scripts.OnClick then
      self._scripts.OnClick(self)
    end
  end,
  Enable = function(self)
    self._disabled = false
  end,
  Disable = function(self)
    self._disabled = true
  end,
  SetEnabled = function(self, enabled)
    self._disabled = not enabled
  end,
  IsEnabled = function(self)
    return not self._disabled
  end,
  SetFontObject = function(self, font)
    self._font = font
  end,
  -- a font file the game does not have is not taken: the text keeps the font it had (`state.fonts` lists the
  -- files of the addon that are there; the game's own are always there)
  SetFont = function(self, file, size, flags)
    local name = tostring(file):match("([^\\/]+)$") or ""
    if tostring(file):find("^Fonts") or context.state.fonts[name] then
      self._fontFile, self._fontSize = file, size
      self._set.SetFont = { n = 3, file, size, flags }
      return true
    end
    return false
  end,
  GetFont = function(self)
    local file = rawget(self, "_fontFile")
    if not file then
      return nil
    end
    return file, rawget(self, "_fontSize"), ""
  end,
  GetCenter = function(self)
    local left, top = self:GetLeft(), self:GetTop()
    return left + (self._width or 0) / 2, top - (self._height or 0) / 2
  end,
  GetEffectiveScale = function()
    return 1
  end,
  SetFocus = function(self)
    self._focus = true
    if self._scripts.OnEditFocusGained then
      self._scripts.OnEditFocusGained(self)
    end
  end,
  ClearFocus = function(self)
    local had = self._focus
    self._focus = false
    if had and self._scripts.OnEditFocusLost then
      self._scripts.OnEditFocusLost(self)
    end
  end,
  -- a texture shows one thing: a colour, a gradient over white, or a picture
  SetColorTexture = function(self, ...)
    self._set.SetGradient, self._set.SetTexture = nil, nil
    self._set.SetColorTexture = { n = select("#", ...), ... }
  end,
  SetTexture = function(self, ...)
    self._set.SetGradient, self._set.SetColorTexture = nil, nil
    self._set.SetTexture = { n = select("#", ...), ... }
  end,
  HighlightText = function(self)
    self._set.HighlightText = { n = 0 }
  end,
  HasFocus = function(self)
    return self._focus == true
  end,
}

require("mock.regions").install(IMPL)

-- ---------- making objects ----------

-- A Set... or Enable... call the mock has no use for itself: kept as it was made, for the dump.
local recorders = {}

---@param name string
---@return function
local function recorder(name)
  recorders[name] = recorders[name] or function(self, ...)
    self._set[name] = { n = select("#", ...), ... }
  end
  return recorders[name]
end

local function object(kind, parent)
  local allowed = METHODS[kind]
  if not allowed then
    error("the mock has no interface object of kind " .. tostring(kind), 3)
  end
  local widget = { _kind = kind, _shown = true, _scripts = {}, _points = {}, _set = {}, _parent = parent or false }
  widget._width, widget._height, widget._font, widget._layer = false, false, false, false
  widget._disabled, widget._focus, widget._scrollChild = false, false, false
  setmetatable(widget, {
    __index = function(_, key)
      if not allowed[key] then
        error(kind .. " has no method or field '" .. tostring(key) .. "'", 2)
      end
      if IMPL[key] then
        return IMPL[key]
      end
      return (key:find("^Set") or key:find("^Enable")) and recorder(key) or noop
    end,
  })
  table.insert(context.registry.frames, widget)
  widget._id = #context.registry.frames
  return widget
end

IMPL.CreateFontString = function(self, _, layer, font)
  local text = object("FontString", self)
  text._layer, text._font = layer or "ARTWORK", font or false
  return text
end
IMPL.CreateTexture = function(self, _, layer, _, sublevel)
  local texture = object("Texture", self)
  texture._layer, texture._sublevel = layer or "ARTWORK", sublevel or 0
  return texture
end

function widgets.install()
  _G.CreateFrame = function(kind, name, parent)
    local frame = object(kind, parent)
    if name then
      _G[name] = frame
      frame._name = name
    end
    return frame
  end
  _G.UIParent = object("Frame")
  _G.Minimap = object("Frame")
  _G.Minimap._name = "Minimap"
  _G.Minimap:SetSize(140, 140)
  _G.Minimap:SetPoint("TOPRIGHT", _G.UIParent, "TOPRIGHT", -20, -20)
  _G.STANDARD_TEXT_FONT = "Fonts\\FRIZQT__.TTF"
  _G.CreateColor = function(red, green, blue, alpha)
    return { r = red, g = green, b = blue, a = alpha or 1 }
  end
  _G.GetCursorPosition = function()
    local cursor = context.state.cursor
    return cursor[1], cursor[2]
  end
  _G.GameTooltip = object("GameTooltip")
  _G.GameTooltip_AddNormalLine = function(tooltip, text)
    rawset(tooltip, "_lines", rawget(tooltip, "_lines") or {})
    table.insert(rawget(tooltip, "_lines"), text)
  end
  _G.TooltipDataProcessor = nil
  _G.UISpecialFrames = {}
  _G.tinsert = table.insert
end

return widgets
