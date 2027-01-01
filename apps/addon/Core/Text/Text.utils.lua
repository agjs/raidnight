-- Text: string helpers (colors, lists, names, patterns). Pure, except `say` (Text.service.lua), which prints to chat.
-- This file holds the general ones: colors, counting, joining and trimming.
local _, ns = ...
---@class CoreText
local Text = ns.module("Core.Text")

-- color("brass", "x") or color("ff0000", "x")
---@param hex RaidNightColor|string a colour name, or six hex digits
---@param value any
---@return string
function Text.color(hex, value)
  return "|cff" .. (Text.COLORS[hex] or hex) .. tostring(value) .. "|r"
end

-- Remove color codes: what is left is the text a player sees.
---@param value any
---@return string
function Text.plain(value)
  return (tostring(value):gsub("|c%x%x%x%x%x%x%x%x", ""):gsub("|r", ""))
end

---@param count number
---@param word string
---@param pluralWord? string
---@return string
function Text.plural(count, word, pluralWord)
  return count .. " " .. (count == 1 and word or (pluralWord or word .. "s"))
end

-- Join names as "a", "a and b", "a, b and c".
---@param items string[]
---@return string
function Text.list(items)
  local count = #items
  if count == 0 then
    return ""
  end
  if count == 1 then
    return items[1]
  end
  return table.concat(items, ", ", 1, count - 1) .. " and " .. items[count]
end

-- The different entries of a list in the order they first appear, and how often each is in it.
---@param items string[]
---@return string[] different
---@return table<string, integer> times
function Text.tally(items)
  local different, times = {}, {}
  for i = 1, #items do
    local item = items[i]
    if not times[item] then
      different[#different + 1] = item
    end
    times[item] = (times[item] or 0) + 1
  end
  return different, times
end

-- Each entry once, with how often it is in the list when that is more than once:
-- { "Vexa", "Quill", "Vexa" } -> { "Vexa x2", "Quill" }.
---@param items string[]
---@return string[]
function Text.counted(items)
  local different, times = Text.tally(items)
  for i = 1, #different do
    local count = times[different[i]]
    different[i] = different[i] .. (count > 1 and (" x" .. count) or "")
  end
  return different
end

---@param value any
---@return string
function Text.trim(value)
  return (tostring(value):gsub("^%s+", ""):gsub("%s+$", ""))
end
