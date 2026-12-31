-- Writes down every interface object the addon made, with what it was told: parent, anchors, size, text, font,
-- colours, layers, scroll and mouse state. tools/preview/ draws a picture from it, so the window can be looked at
-- without the game.
local context = require("mock.context")
local metrics = require("mock.metrics")

local dump = {}

-- ---------- JSON ----------

local ESCAPES = { ['"'] = '\\"', ["\\"] = "\\\\", ["\n"] = "\\n", ["\r"] = "\\r", ["\t"] = "\\t" }

---@param text string
---@return string
local function quote(text)
  return '"'
    .. text:gsub('[%c"\\]', function(char)
      return ESCAPES[char] or string.format("\\u%04x", char:byte())
    end)
    .. '"'
end

---@type fun(value: any): string
local encode

---@param list table
---@return string
local function encodeList(list)
  local parts = {}
  for index = 1, list.n or #list do
    parts[index] = encode(list[index])
  end
  return "[" .. table.concat(parts, ",") .. "]"
end

---@param map table
---@return string
local function encodeMap(map)
  local keys = {}
  for key in pairs(map) do
    keys[#keys + 1] = tostring(key)
  end
  table.sort(keys)
  local parts = {}
  for index, key in ipairs(keys) do
    parts[index] = quote(key) .. ":" .. encode(map[key])
  end
  return "{" .. table.concat(parts, ",") .. "}"
end

encode = function(value)
  local kind = type(value)
  if kind == "table" then
    local isList = value.list or value.n or #value > 0
    return isList and encodeList(value) or encodeMap(value)
  elseif kind == "string" then
    return quote(value)
  elseif kind == "number" or kind == "boolean" then
    return tostring(value)
  end
  return "null"
end

-- ---------- the objects ----------

-- An argument of a recorded call: an interface object becomes its id, any other table is left out.
---@param value any
---@return any
local function plainArg(value)
  if type(value) ~= "table" then
    return value
  end
  if value.r and value.g and value.b then
    return { value.r, value.g, value.b, value.a or 1 } -- a colour, as CreateColor makes it
  end
  return value._id and { ref = value._id } or nil
end

---@param object table
---@return table
local function calls(object)
  local out = {}
  for name, args in pairs(object._set) do
    local list = { n = args.n }
    for index = 1, args.n do
      list[index] = plainArg(args[index])
    end
    out[name] = list
  end
  return out
end

---@param other table|false|nil an interface object
---@return integer?
local function idOf(other)
  return other and other._id or nil
end

---@param object table
---@return table
local function points(object)
  local out = { list = true }
  for index, entry in ipairs(object._points) do
    out[index] = {
      point = entry.point,
      to = idOf(entry.to),
      toPoint = entry.toPoint,
      left = entry.left,
      top = entry.top,
    }
  end
  return out
end

-- The addon's own fields on an object that are plain values (a row's item link, for one).
---@param object table
---@return table
local function fields(object)
  local out = {}
  for key, value in pairs(object) do
    local simple = type(value) == "string" or type(value) == "number" or type(value) == "boolean"
    if type(key) == "string" and not key:find("^_") and simple then
      out[key] = value
    end
  end
  return out
end

---@param object table
---@return table
local function describe(object)
  return {
    id = object._id,
    kind = object._kind,
    name = rawget(object, "_name"),
    parent = idOf(object._parent),
    shown = object._shown,
    points = points(object),
    width = object._width or nil,
    height = object._height or nil,
    layer = object._layer or nil,
    sublevel = rawget(object, "_sublevel"),
    font = object._font or nil,
    fontSize = rawget(object, "_fontSize"),
    text = rawget(object, "_text"),
    scroll = rawget(object, "_scroll"),
    scrollChild = idOf(object._scrollChild),
    focus = object._focus or nil,
    disabled = object._disabled or nil,
    set = calls(object),
    fields = fields(object),
  }
end

-- Everything on screen as one table. `root` is the name of the frame the picture is about.
---@param root string?
---@return table
function dump.tree(root)
  local objects = { list = true }
  for index, object in ipairs(context.registry.frames) do
    objects[index] = describe(object)
  end
  return {
    root = root or "RaidNightWindow",
    screen = { context.state.screen[1], context.state.screen[2] },
    metrics = {
      fonts = metrics.FONTS,
      defaultFont = metrics.DEFAULT_FONT,
      glyphs = metrics.GLYPHS,
      lower = metrics.LOWER,
      upper = metrics.UPPER,
      digit = metrics.DIGIT,
      other = metrics.OTHER,
      scale = metrics.scale,
    },
    objects = objects,
  }
end

---@param root string?
---@return string
function dump.json(root)
  return encode(dump.tree(root))
end

-- Writes the dump to a file.
---@param path string
---@param root string?
function dump.write(path, root)
  local file = assert(io.open(path, "w"))
  file:write(dump.json(root))
  file:close()
end

return dump
