-- Base64, both ways. Pure.
local _, ns = ...
---@class CoreCodec
local Codec = ns.module("Core.Codec")

local floor = math.floor
local byte, char, sub = string.byte, string.char, string.sub
local concat = table.concat

---@type table<integer, integer>
local VALUE_OF = {}
for i = 1, 64 do
  VALUE_OF[byte(Codec.ALPHABET, i)] = i - 1
end

---@param value integer
---@return string
local function letter(value)
  return sub(Codec.ALPHABET, value + 1, value + 1)
end

-- The last one or two bytes, padded with "=".
---@param data string
---@return string?
local function encodeRest(data)
  local count = #data
  local rest = count % 3
  if rest == 1 then
    local first = byte(data, count)
    return letter(floor(first / 4)) .. letter((first % 4) * 16) .. "=="
  elseif rest == 2 then
    local first, second = byte(data, count - 1, count)
    return letter(floor(first / 4)) .. letter((first % 4) * 16 + floor(second / 16)) .. letter((second % 16) * 4) .. "="
  end
  return nil
end

---@param data string
---@return string
function Codec.toBase64(data)
  local out = {}
  for i = 1, #data - 2, 3 do
    local first, second, third = byte(data, i, i + 2)
    out[#out + 1] = letter(floor(first / 4))
      .. letter((first % 4) * 16 + floor(second / 16))
      .. letter((second % 16) * 4 + floor(third / 64))
      .. letter(third % 64)
  end
  local tail = encodeRest(data)
  if tail then
    out[#out + 1] = tail
  end
  return concat(out)
end

-- The bytes of the group of up to four letters at `from`, or nil when one is not a base64 letter.
---@param text string
---@param from integer
---@return string?
local function decodeGroup(text, from)
  local first, second = VALUE_OF[byte(text, from)], VALUE_OF[byte(text, from + 1) or 0]
  if not first or not second then
    return nil
  end
  local third, fourth = byte(text, from + 2), byte(text, from + 3)
  if (third and not VALUE_OF[third]) or (fourth and not VALUE_OF[fourth]) then
    return nil
  end
  local one = first * 4 + floor(second / 16)
  if not third then
    return char(one)
  end
  third = VALUE_OF[third]
  local two = (second % 16) * 16 + floor(third / 4)
  if not fourth then
    return char(one, two)
  end
  return char(one, two, (third % 4) * 64 + VALUE_OF[fourth])
end

-- Returns the bytes, or nil when the text is not base64.
---@param text string
---@return string?
function Codec.fromBase64(text)
  text = text:gsub("=+$", "")
  local count = #text
  if count % 4 == 1 then
    return nil
  end
  local out = {}
  for i = 1, count, 4 do
    local group = decodeGroup(text, i)
    if not group then
      return nil
    end
    out[#out + 1] = group
  end
  return concat(out)
end
