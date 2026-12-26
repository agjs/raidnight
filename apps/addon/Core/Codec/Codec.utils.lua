-- Codec: turns a table into the text a player copies between the site and the game, and back. Pure.
--
--   RN1:<checksum>:<base64 of JSON>
--
-- RN1 is the format version. The checksum (Adler-32 of the JSON, 8 hex digits) catches text that was cut short or
-- damaged on the way, so a half-pasted plan is refused instead of half-used.
local _, ns = ...
---@class CoreCodec
local Codec = ns.module("Core.Codec")
---@type CoreJson
local Json = ns.module("Core.Json")

---@param prefix string
---@param json string
---@param body string
---@return string
local function envelope(prefix, json, body)
  return prefix .. ":" .. Codec.checksum(json) .. ":" .. Codec.toBase64(body)
end

-- Codec.pack(table, deflate) -> text, or nil and the reason. `deflate` is optional: a function that takes bytes
-- and returns them deflated, or nil when it cannot.
---@param value any
---@param deflate? RaidNightDeflate
---@return string? text
---@return string? err
function Codec.pack(value, deflate)
  local json, err = Json.encode(value)
  if not json then
    return nil, err
  end
  local packed = deflate and deflate(json)
  if type(packed) == "string" and #packed > 0 and #packed < #json then
    return envelope(Codec.PACKED_PREFIX, json, packed)
  end
  return envelope(Codec.PREFIX, json, json)
end

-- The three parts of a pasted text, or nil and a sentence a player can read.
---@class RaidNightEnvelope
---@field prefix string
---@field sum string
---@field body string

---@param text any
---@return RaidNightEnvelope? parts
---@return string? refusal
local function split(text)
  if type(text) ~= "string" then
    return nil, "There is nothing to read."
  end
  if #text > Codec.MAX_LENGTH then
    return nil, "That text is far too long to be from Raid Night."
  end
  -- copying from a web page or a chat can add spaces and line breaks
  text = text:gsub("%s+", "")
  if text == "" then
    return nil, "There is nothing to read."
  end
  local prefix, sum, body = text:match("^(%w+):(%x+):([%w+/=]+)$")
  if not prefix then
    return nil, "That is not text from Raid Night. Copy it again from the raid's page."
  end
  if prefix ~= Codec.PREFIX and prefix ~= Codec.PACKED_PREFIX then
    return nil, "That text is from a newer Raid Night. Update the addon and try again."
  end
  return { prefix = prefix, sum = sum, body = body }
end

---@type string
local DAMAGED = "The text is incomplete or damaged. Copy all of it again."

-- The JSON inside the parts, checked against the checksum, or nil and a sentence a player can read.
---@param parts RaidNightEnvelope
---@param inflate? RaidNightDeflate
---@return string? json
---@return string? refusal
local function openBody(parts, inflate)
  local json = Codec.fromBase64(parts.body)
  if json and parts.prefix == Codec.PACKED_PREFIX then
    if not inflate then
      return nil, "This game client cannot read that text. Ask for the plan again."
    end
    json = inflate(json --[[@as string]]) -- checked by `if json and` above
    if type(json) ~= "string" or #json > Codec.MAX_JSON then
      json = nil
    end
  end
  if not json or Codec.checksum(json) ~= parts.sum:lower() then
    return nil, DAMAGED
  end
  return json
end

-- Codec.unpack(text, inflate) -> table, or nil and a sentence a player can read. `inflate` is optional: the
-- reverse of `deflate`, needed only for RNZ1 text.
---@param text any
---@param inflate? RaidNightDeflate
---@return table? value
---@return string? refusal
function Codec.unpack(text, inflate)
  local parts, refusal = split(text)
  if not parts then
    return nil, refusal
  end
  local json, damaged = openBody(parts, inflate)
  if not json then
    return nil, damaged
  end
  local value, err = Json.decode(json)
  if not value then
    return nil, "The text could not be read (" .. tostring(err) .. ")."
  end
  return value
end
