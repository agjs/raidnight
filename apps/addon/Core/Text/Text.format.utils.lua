-- The game's message formats ("%s rolls %d (%d-%d)") as patterns that read the values back. Pure.
local _, ns = ...
---@class CoreText
local Text = ns.module("Core.Text")

---@type string
local MAGIC = "([%^%$%(%)%%%.%[%]%*%+%-%?])"

-- Turns one of the game's message formats into a Lua pattern that captures its values:
--   "%s rolls %d (%d-%d)"       -> "^(.+) rolls (%d+) %((%d+)%-(%d+)%)$"
--   "%1$s receives loot: %2$s." -> captures in the order they appear in the text
-- Returns the pattern and, for each capture in text order, the number of the argument it holds.
---@param fmt string
---@return string pattern
---@return integer[] order
function Text.formatToPattern(fmt)
  local order = {}
  local nextArg = 0
  -- protect the placeholders, escape everything else, then put captures back
  local marked = fmt:gsub("%%(%d*)%$?([sd])", function(position, kind)
    nextArg = nextArg + 1
    order[#order + 1] = tonumber(position) or nextArg
    return "\1" .. kind
  end)
  marked = marked:gsub(MAGIC, "%%%1")
  marked = marked:gsub("\1s", "(.+)"):gsub("\1d", "(%%d+)")
  return "^" .. marked .. "$", order
end

-- Applies a pattern from formatToPattern. Returns the arguments in their numbered order, or nil.
---@param text string
---@param pattern string
---@param order integer[]
---@return string[]?
function Text.matchFormat(text, pattern, order)
  local found = { text:match(pattern) }
  if #found == 0 then
    return nil
  end
  local args = {}
  for i = 1, #found do
    args[order[i] or i] = found[i]
  end
  return args
end

-- The other way round: puts values into one of the game's message formats, numbered placeholders included.
--   Text.fillFormat("%s receives loot: %s.", "Brakk", "a shard") -> "Brakk receives loot: a shard."
---@param fmt string
---@param ... any
---@return string
function Text.fillFormat(fmt, ...)
  local args = { ... }
  local nextArg = 0
  return (
    fmt:gsub("%%(%d*)%$?[sd]", function(position)
      nextArg = nextArg + 1
      return tostring(args[tonumber(position) or nextArg])
    end)
  )
end
