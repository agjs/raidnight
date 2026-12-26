-- Character names, which the game and the site write in slightly different ways. Pure.
local _, ns = ...
---@class CoreText
local Text = ns.module("Core.Text")

-- Lower case with everything but letters and digits removed: "Kel'Thuzad " and "kelthuzad" compare equal.
-- Bytes above 127 (accented letters) are kept, so "Zoë" does not become "zo".
---@param value any
---@return string
function Text.fold(value)
  return (tostring(value):lower():gsub("[%z\1-\47\58-\64\91-\96\123-\127]", ""))
end

-- The first word of a name: "Brakk" from "Brakk Stonehollow" or "Brakk-Stonehollow".
---@param name any
---@return string
function Text.firstWord(name)
  return tostring(name):match("^[^%s%-]+") or ""
end

---@param name string
---@return boolean
local function isOneWord(name)
  return not name:find("[%s%-]")
end

-- Whether two names are the same character. The game sometimes shows only a first name, so a one-word name
-- matches a full name with the same first word; two full names must match entirely.
---@param left any
---@param right any
---@return boolean
function Text.sameName(left, right)
  if type(left) ~= "string" or type(right) ~= "string" then
    return false
  end
  left, right = Text.trim(left), Text.trim(right)
  if left == "" or right == "" then
    return false
  end
  if Text.fold(left) == Text.fold(right) then
    return true
  end
  if isOneWord(left) ~= isOneWord(right) then
    return Text.fold(Text.firstWord(left)) == Text.fold(Text.firstWord(right))
  end
  return false
end
