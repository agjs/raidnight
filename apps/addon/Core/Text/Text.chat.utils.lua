-- Long chat messages cut into lines the game accepts. Pure.
local _, ns = ...
---@class CoreText
local Text = ns.module("Core.Text")

-- The last place within the first `limit` characters where `text` can be broken: a space outside an item link.
---@param text string
---@param limit integer
---@return integer?
local function safeBreak(text, limit)
  local cut
  local inLink = false
  for i = 1, math.min(limit, #text) do
    local two = text:sub(i, i + 1)
    if two == "|H" then
      inLink = true
    elseif two == "|h" and text:sub(i + 2, i + 2) ~= "[" then
      inLink = false
    end
    if not inLink and text:sub(i, i) == " " then
      cut = i
    end
  end
  return cut
end

-- Cuts a chat message into lines of at most `limit` characters, breaking only at a space that is outside an item
-- link, so a link is never cut in half. At most `maxLines` lines: what does not fit after the last one is left
-- out, and a text with no safe place to break gives no lines at all.
---@param text string
---@param limit integer
---@param maxLines? integer
---@return string[]
function Text.chatLines(text, limit, maxLines)
  local lines = {}
  local rest = text
  while #rest > limit do
    local cut = safeBreak(rest, limit)
    if not cut then
      return lines
    end
    lines[#lines + 1] = rest:sub(1, cut - 1)
    rest = rest:sub(cut + 1)
    if #lines >= (maxLines or 3) then
      return lines
    end
  end
  lines[#lines + 1] = rest
  return lines
end
