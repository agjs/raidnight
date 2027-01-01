-- How wide and high text is in the mock client. The game measures text with its font; the mock has no font, so it
-- uses a table of glyph widths, as a share of the font size. The numbers were fitted to a screenshot of the addon
-- in the game (see docs/addon/developing.md): they are close, never exact. The previewer reads the same table from
-- the dump, so the mock and the picture agree on every width.
local metrics = {}

-- The font objects the addon uses: size in interface units, and the colour a font object starts with.
metrics.FONTS = {
  GameFontNormal = { size = 12, color = { 1, 0.82, 0 } },
  GameFontNormalSmall = { size = 10, color = { 1, 0.82, 0 } },
  GameFontNormalLarge = { size = 16, color = { 1, 0.82, 0 } },
  GameFontHighlight = { size = 12, color = { 1, 1, 1 } },
  GameFontHighlightSmall = { size = 10, color = { 1, 1, 1 } },
  GameFontHighlightLarge = { size = 16, color = { 1, 1, 1 } },
  GameFontDisable = { size = 12, color = { 0.5, 0.5, 0.5 } },
  GameFontDisableSmall = { size = 10, color = { 0.5, 0.5, 0.5 } },
  ChatFontNormal = { size = 14, color = { 1, 1, 1 } },
}
metrics.DEFAULT_FONT = { size = 12, color = { 1, 1, 1 } }

-- Glyph widths as a share of the font size. A character that is not listed gets its class's width.
metrics.NARROW, metrics.SLIM, metrics.WIDE = 0.28, 0.39, 0.9
metrics.LOWER, metrics.UPPER, metrics.DIGIT, metrics.OTHER = 0.57, 0.73, 0.6, 0.43
metrics.GLYPHS = {}
for char in ("il.,:;'|! "):gmatch(".") do
  metrics.GLYPHS[char] = metrics.NARROW
end
for char in ("jtfrI()[]-/"):gmatch(".") do
  metrics.GLYPHS[char] = metrics.SLIM
end
for char in ("mwMW"):gmatch(".") do
  metrics.GLYPHS[char] = metrics.WIDE
end
-- A test or a preview may widen every glyph, to see what a wider font does to the layout.
metrics.scale = 1

---@param char string one character (a byte sequence of UTF-8)
---@return number
local function glyph(char)
  local known = metrics.GLYPHS[char]
  if known then
    return known
  elseif char:find("^%l") then
    return metrics.LOWER
  elseif char:find("^%u") then
    return metrics.UPPER
  elseif char:find("^%d") then
    return metrics.DIGIT
  end
  return metrics.OTHER
end

-- The text a player sees: colour codes and the wrapping of a link taken away.
---@param text any
---@return string
function metrics.plain(text)
  local out = tostring(text or "")
  out = out:gsub("|c%x%x%x%x%x%x%x%x", ""):gsub("|cn[^:]*:", ""):gsub("|r", "")
  out = out:gsub("|H[^|]*|h", ""):gsub("|h", "")
  return out
end

-- The width of plain text at a font size, in interface units.
---@param text string
---@param size number
---@return number
function metrics.width(text, size)
  local total = 0
  for char in text:gmatch("[%z\1-\127\194-\244][\128-\191]*") do
    total = total + glyph(char)
  end
  return total * size * metrics.scale
end

-- How many lines text takes when it wraps at spaces in `width`.
---@param text string
---@param size number
---@param width number
---@return integer
function metrics.lines(text, size, width)
  local lines, used = 1, 0
  local space = metrics.width(" ", size)
  for word in text:gmatch("%S+") do
    local need = metrics.width(word, size)
    if used > 0 and used + space + need > width then
      lines, used = lines + 1, need
    else
      used = used + (used > 0 and space or 0) + need
    end
  end
  return lines
end

---@param name string?
---@return { size: number, color: number[] }
function metrics.font(name)
  return metrics.FONTS[name] or metrics.DEFAULT_FONT
end

return metrics
