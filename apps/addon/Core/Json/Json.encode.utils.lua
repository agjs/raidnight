-- Writing Lua values as JSON text. Pure. Json.encode (Json.utils.lua) is the way in.
--
-- Lua tables hold both lists and maps. A table is written as a list when its keys are exactly 1..n, and as a map
-- otherwise. An empty table is written as [] (the site accepts [] where it expects an empty map).
local _, ns = ...
---@class CoreJson
local Json = ns.module("Core.Json")

local floor, huge = math.floor, math.huge
local byte, format = string.byte, string.format

---@param found string
---@return string
local function escapeChar(found)
  return Json.ESCAPES[found] or format("\\u%04x", byte(found))
end

---@param value string
---@return string
local function encodeString(value)
  return '"' .. value:gsub('[%c"\\]', escapeChar) .. '"'
end

-- The number of items when `value` is a list (keys 1..n and nothing else), or nil when it is a map.
---@param value table
---@return integer?
local function listLength(value)
  local count = 0
  for _ in pairs(value) do
    count = count + 1
  end
  for i = 1, count do
    if value[i] == nil then
      return nil
    end
  end
  return count
end

-- sorted keys, so the same data always gives the same text (and the same checksum)
---@param value table
---@return string[]
local function sortedKeys(value)
  local keys = {}
  for key in pairs(value) do
    if type(key) ~= "string" then
      error("a map key must be text, got " .. type(key))
    end
    keys[#keys + 1] = key
  end
  table.sort(keys)
  return keys
end

---@param list any[]
---@param count integer
---@param depth integer
---@param out string[]
local function writeList(list, count, depth, out)
  out[#out + 1] = "["
  for i = 1, count do
    if i > 1 then
      out[#out + 1] = ","
    end
    Json.writeValue(list[i], depth + 1, out)
  end
  out[#out + 1] = "]"
end

---@param map table<string, any>
---@param depth integer
---@param out string[]
local function writeMap(map, depth, out)
  local keys = sortedKeys(map)
  out[#out + 1] = "{"
  for i = 1, #keys do
    if i > 1 then
      out[#out + 1] = ","
    end
    out[#out + 1] = encodeString(keys[i])
    out[#out + 1] = ":"
    Json.writeValue(map[keys[i]], depth + 1, out)
  end
  out[#out + 1] = "}"
end

---@param value table
---@param depth integer
---@param out string[]
local function writeTable(value, depth, out)
  if depth > Json.MAX_DEPTH then
    error("nested too deeply")
  end
  local count = listLength(value)
  if count then
    writeList(value, count, depth, out)
  else
    writeMap(value, depth, out)
  end
end

---@param value number
---@return string
local function formatNumber(value)
  if value ~= value or value == huge or value == -huge then
    error("a number must be finite")
  end
  if value == floor(value) and value > -1e15 and value < 1e15 then
    -- not "%d": where the C `long` is 32 bits, as in the game on Windows, it overflows above 2,147,483,647
    return format("%.0f", value)
  end
  return format("%.14g", value)
end

---@type table<string, fun(value: any, depth: integer, out: string[])>
local WRITERS = {
  string = function(value, _, out)
    out[#out + 1] = encodeString(value)
  end,
  number = function(value, _, out)
    out[#out + 1] = formatNumber(value)
  end,
  boolean = function(value, _, out)
    out[#out + 1] = value and "true" or "false"
  end,
  table = writeTable,
}

-- Appends the pieces of one value's text to `out`. Raises an error for a value JSON cannot hold.
---@param value any
---@param depth integer
---@param out string[]
function Json.writeValue(value, depth, out)
  local kind = type(value)
  local write = WRITERS[kind]
  if not write then
    error("cannot write a " .. kind)
  end
  write(value, depth, out)
end
