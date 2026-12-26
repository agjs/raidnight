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

---@param value any
---@return string
function Text.trim(value)
  return (tostring(value):gsub("^%s+", ""):gsub("%s+$", ""))
end
