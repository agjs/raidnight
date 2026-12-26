-- Reading a JSON string, with its escapes. Pure.
local _, ns = ...
---@class CoreJson
local Json = ns.module("Core.Json")

local floor = math.floor
local char, sub, find = string.char, string.sub, string.find
local concat = table.concat

-- Stops the reading; Json.decode turns this into its reason.
---@param pos integer
---@param what string
function Json.fail(pos, what)
  error({ pos = pos, what = what }, 0)
end

---@param code integer
---@return string
local function utf8(code)
  if code < 0x80 then
    return char(code)
  elseif code < 0x800 then
    return char(0xC0 + floor(code / 0x40), 0x80 + code % 0x40)
  elseif code < 0x10000 then
    return char(0xE0 + floor(code / 0x1000), 0x80 + floor(code / 0x40) % 0x40, 0x80 + code % 0x40)
  end
  return char(
    0xF0 + floor(code / 0x40000),
    0x80 + floor(code / 0x1000) % 0x40,
    0x80 + floor(code / 0x40) % 0x40,
    0x80 + code % 0x40
  )
end

-- A surrogate pair is two escapes that make one character. `high` is the first, found at `stop`.
---@param text string
---@param stop integer
---@param high integer
---@return integer code
---@return integer nextFrom
local function readPair(text, stop, high)
  local low = sub(text, stop + 6, stop + 11)
  if not find(low, "^\\u[dD][c-fC-F]%x%x$") then
    Json.fail(stop, "half a surrogate pair")
  end
  return 0x10000 + (high - 0xD800) * 0x400 + (tonumber(sub(low, 3), 16) - 0xDC00), stop + 12
end

-- The \uXXXX escape at `stop`: its character, and where reading goes on.
---@param text string
---@param stop integer
---@return string char
---@return integer nextFrom
local function readUnicode(text, stop)
  local hex = sub(text, stop + 2, stop + 5)
  if not find(hex, "^%x%x%x%x$") then
    Json.fail(stop, "a bad \\u escape")
  end
  local code = tonumber(hex, 16)
  local nextFrom = stop + 6
  if code >= 0xD800 and code <= 0xDBFF then
    code, nextFrom = readPair(text, stop, code)
  elseif code >= 0xDC00 and code <= 0xDFFF then
    Json.fail(stop, "half a surrogate pair")
  end
  return utf8(code), nextFrom
end

-- The escape at `stop`: what it stands for, and where reading goes on.
---@param text string
---@param stop integer
---@return string char
---@return integer nextFrom
local function readEscape(text, stop)
  local letter = sub(text, stop + 1, stop + 1)
  if letter == "u" then
    return readUnicode(text, stop)
  end
  local plain = Json.UNESCAPES[letter]
  if not plain then
    Json.fail(stop, "a bad escape")
  end
  return plain, stop + 2
end

-- `pos` is just after the opening quote. Returns the string and the position after the closing quote.
---@param text string
---@param pos integer
---@return string value
---@return integer nextPos
function Json.readString(text, pos)
  local parts = {}
  local from = pos
  while true do
    local stop = find(text, '["\\%c]', from)
    if not stop then
      Json.fail(pos, "text that never ends")
    end
    ---@cast stop integer
    local found = sub(text, stop, stop)
    if found == '"' then
      parts[#parts + 1] = sub(text, from, stop - 1)
      return concat(parts), stop + 1
    end
    if found ~= "\\" then
      Json.fail(stop, "a control character inside text")
    end
    parts[#parts + 1] = sub(text, from, stop - 1)
    parts[#parts + 1], from = readEscape(text, stop)
  end
end
