-- Json: a small, strict JSON encoder and decoder in plain Lua. Pure: no game calls.
-- The addon does not rely on the client's own JSON functions, so the same code is tested outside the game and
-- the text it produces is the same in every client version. This file is the way in; writing is in
-- Json.encode.utils.lua, reading in Json.decode.utils.lua and Json.string.utils.lua.
local _, ns = ...
---@class CoreJson
local Json = ns.module("Core.Json")

local concat = table.concat

-- Json.encode(value) -> text, or nil and the reason.
---@param value any
---@return string? text
---@return string? err
function Json.encode(value)
  local out = {}
  local ok, err = pcall(Json.writeValue, value, 1, out)
  if not ok then
    return nil, tostring(err)
  end
  return concat(out)
end

-- Json.decode(text) -> value, or nil and the reason. The top value must be a list or a map.
---@param text any
---@return table? value
---@return string? err
function Json.decode(text)
  if type(text) ~= "string" then
    return nil, "not text"
  end
  local ok, value, pos = pcall(Json.readValue, text, 1, 1)
  if not ok then
    local err = value
    if type(err) == "table" then
      return nil, "found " .. err.what .. " at character " .. err.pos
    end
    return nil, tostring(err)
  end
  if type(value) ~= "table" then
    return nil, "the top value must be a list or a map"
  end
  if Json.skipSpace(text, pos) <= #text then
    return nil, "found extra text after the value"
  end
  return value
end
