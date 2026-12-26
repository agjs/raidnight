-- Reading lists, maps and the other values of a JSON text. Pure. Json.decode (Json.utils.lua) is the way in.
local _, ns = ...
---@class CoreJson
local Json = ns.module("Core.Json")

local sub, find = string.sub, string.find

---@param text string
---@param pos integer
---@return integer
function Json.skipSpace(text, pos)
  local _, last = find(text, "^[ \t\r\n]*", pos)
  return last + 1
end

-- After an item: true and the position past the bracket, or false and the position past the comma.
---@param text string
---@param pos integer
---@param closing string
---@param missing string
---@return boolean closed
---@return integer nextPos
local function afterItem(text, pos, closing, missing)
  pos = Json.skipSpace(text, pos)
  local found = sub(text, pos, pos)
  if found == closing then
    return true, pos + 1
  elseif found ~= "," then
    Json.fail(pos, missing)
  end
  return false, pos + 1
end

---@param text string
---@param pos integer
---@param depth integer
---@return any[] list
---@return integer nextPos
local function readList(text, pos, depth)
  local list = {}
  pos = Json.skipSpace(text, pos)
  if sub(text, pos, pos) == "]" then
    return list, pos + 1
  end
  local closed = false
  while not closed do
    local value
    value, pos = Json.readValue(text, pos, depth)
    if value == nil then
      Json.fail(pos, "null inside a list")
    end
    list[#list + 1] = value
    closed, pos = afterItem(text, pos, "]", "a missing comma in a list")
  end
  return list, pos
end

-- A map key and its colon: the key, and the position of its value.
---@param text string
---@param pos integer
---@return string key
---@return integer valuePos
local function readKey(text, pos)
  pos = Json.skipSpace(text, pos)
  if sub(text, pos, pos) ~= '"' then
    Json.fail(pos, "a map key that is not text")
  end
  local key
  key, pos = Json.readString(text, pos + 1)
  pos = Json.skipSpace(text, pos)
  if sub(text, pos, pos) ~= ":" then
    Json.fail(pos, "a missing colon")
  end
  return key, pos + 1
end

---@param text string
---@param pos integer
---@param depth integer
---@return table<string, any> map
---@return integer nextPos
local function readMap(text, pos, depth)
  local map = {}
  pos = Json.skipSpace(text, pos)
  if sub(text, pos, pos) == "}" then
    return map, pos + 1
  end
  local closed = false
  while not closed do
    local key, value
    key, pos = readKey(text, pos)
    value, pos = Json.readValue(text, pos, depth)
    map[key] = value -- null leaves the key out
    closed, pos = afterItem(text, pos, "}", "a missing comma in a map")
  end
  return map, pos
end

-- true, false, null or a number.
---@param text string
---@param pos integer
---@return boolean|number|nil value
---@return integer nextPos
local function readLiteral(text, pos)
  if sub(text, pos, pos + 3) == "true" then
    return true, pos + 4
  elseif sub(text, pos, pos + 4) == "false" then
    return false, pos + 5
  elseif sub(text, pos, pos + 3) == "null" then
    return nil, pos + 4
  end
  local _, last = find(text, "^-?%d+%.?%d*[eE]?[+-]?%d*", pos)
  local number = last and tonumber(sub(text, pos, last))
  if not number then
    Json.fail(pos, "something that is not a value")
  end
  return number, last + 1
end

-- The value that starts at or after `pos`, and the position after it. Stops through Json.fail.
---@param text string
---@param pos integer
---@param depth integer
---@return any value
---@return integer nextPos
function Json.readValue(text, pos, depth)
  if depth > Json.MAX_DEPTH then
    Json.fail(pos, "nesting that is too deep")
  end
  pos = Json.skipSpace(text, pos)
  local found = sub(text, pos, pos)
  if found == "{" then
    return readMap(text, pos + 1, depth + 1)
  elseif found == "[" then
    return readList(text, pos + 1, depth + 1)
  elseif found == '"' then
    return Json.readString(text, pos + 1)
  end
  return readLiteral(text, pos)
end
