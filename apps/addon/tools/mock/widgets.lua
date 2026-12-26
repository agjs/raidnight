-- Frames and widgets: calling a method an interface object does not have is an error (tools/forever-widgets.lua).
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
-- Methods the client has that its API export does not list (they are written in the game's own Lua).
for _, name in ipairs({ "AddLine", "GetItem" }) do
  METHODS.GameTooltip[name] = true
end

local function noop() end

-- What the mock really does for a method. Anything else that the client has is accepted and does nothing.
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
  end,
  GetText = function(self)
    return rawget(self, "_text")
  end,
  GetStringHeight = function()
    return 14
  end,
  GetStringWidth = function()
    return 60
  end,
  GetPoint = function()
    return "CENTER", nil, "CENTER", 0, 0
  end,
  GetVerticalScroll = function(self)
    return rawget(self, "_scroll") or 0
  end,
  SetVerticalScroll = function(self, value)
    self._scroll = value
  end,
  GetVerticalScrollRange = function()
    return 0
  end,
  Click = function(self)
    if self._scripts.OnClick then
      self._scripts.OnClick(self)
    end
  end,
}

local function object(kind)
  local allowed = METHODS[kind]
  if not allowed then
    error("the mock has no interface object of kind " .. tostring(kind), 3)
  end
  local widget = { _kind = kind, _shown = true, _scripts = {} }
  setmetatable(widget, {
    __index = function(_, key)
      if not allowed[key] then
        error(kind .. " has no method or field '" .. tostring(key) .. "'", 2)
      end
      return IMPL[key] or noop
    end,
  })
  table.insert(context.registry.frames, widget)
  return widget
end

IMPL.CreateFontString = function()
  return object("FontString")
end
IMPL.CreateTexture = function()
  return object("Texture")
end

function widgets.install()
  _G.CreateFrame = function(kind, name)
    local frame = object(kind)
    if name then
      _G[name] = frame
    end
    return frame
  end
  _G.UIParent = object("Frame")
  _G.GameTooltip = object("GameTooltip")
  _G.GameTooltip_AddNormalLine = function(tooltip, text)
    tooltip._lines = tooltip._lines or {}
    table.insert(tooltip._lines, text)
  end
  _G.TooltipDataProcessor = nil
  _G.UISpecialFrames = {}
  _G.tinsert = table.insert
end

return widgets
