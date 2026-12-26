-- The checksum of the copy text. Pure.
local _, ns = ...
---@class CoreCodec
local Codec = ns.module("Core.Codec")

local byte, format = string.byte, string.format

-- Adler-32 as 8 hex digits. Sums are reduced every 3,800 bytes, so they stay exact in a Lua number.
---@param data string
---@return string
function Codec.checksum(data)
  local low, high = 1, 0
  local count = #data
  local from = 1
  while from <= count do
    local last = from + 3799
    if last > count then
      last = count
    end
    for i = from, last do
      low = low + byte(data, i)
      high = high + low
    end
    low = low % 65521
    high = high % 65521
    from = last + 1
  end
  return format("%04x%04x", high, low)
end
