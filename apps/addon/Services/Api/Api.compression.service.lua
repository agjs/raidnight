-- The game's own deflate, used to make texts shorter. Trusted only after it has proved it gives back its input.
local _, ns = ...
---@class ServicesApi
local Api = ns.module("Services.Api")
local call = Api.call

---@type boolean?
local deflateWorks -- nil until tested

---@return integer
local function deflateMethod()
  local methods = Enum and Enum.CompressionMethod
  return methods and methods.Deflate or 0
end

-- Bytes deflated by the game, or nil when it cannot.
---@param bytes string
---@return string?
function Api.deflate(bytes)
  local encoding = C_EncodingUtil
  if not (encoding and encoding.CompressString) then
    return nil
  end
  local packed = call(encoding.CompressString, bytes, deflateMethod())
  return type(packed) == "string" and packed or nil
end

-- The reverse of Api.deflate, or nil.
---@param bytes string
---@return string?
function Api.inflate(bytes)
  local encoding = C_EncodingUtil
  if not (encoding and encoding.DecompressString) then
    return nil
  end
  local plainBytes = call(encoding.DecompressString, bytes, deflateMethod())
  return type(plainBytes) == "string" and plainBytes or nil
end

-- Repeated text, so deflate has something to shorten, followed by every byte value.
---@return string
local function testSample()
  local parts = {}
  for i = 0, 255 do
    parts[#parts + 1] = string.char(i)
  end
  return string.rep("Raid Night ", 40) .. table.concat(parts)
end

-- True when the game's deflate gives back exactly what went in. Tested once, with every byte value.
---@return boolean
function Api.deflateWorks()
  if deflateWorks == nil then
    local sample = testSample()
    local packed = Api.deflate(sample)
    deflateWorks = packed ~= nil and #packed < #sample and Api.inflate(packed) == sample
  end
  return deflateWorks
end
