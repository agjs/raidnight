-- The small pieces every part of the window is drawn with.
local _, ns = ...
---@class RaidNightLabelButton: ForeverButton
---@field label ForeverFontString
---@class UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type CoreText
local Text = ns.module("Core.Text")

---@alias RaidNightRegionParent ForeverFrame|ForeverButton|ForeverScrollFrame|ForeverEditBox

---@param parent RaidNightRegionParent
---@param layer string
---@param color RaidNightRGBA
---@return ForeverTexture
function Widgets.texture(parent, layer, color)
  local texture = parent:CreateTexture(nil, layer)
  texture:SetColorTexture(color[1], color[2], color[3], color[4] or 1)
  return texture
end

---@param texture ForeverTexture
---@param color RaidNightRGBA
function Widgets.fill(texture, color)
  texture:SetColorTexture(color[1], color[2], color[3], color[4] or 1)
end

-- Gives a text one of the window's styles: the weight and the height of its font.
---@param fontString ForeverFontString
---@param style RaidNightTextStyle
function Widgets.setStyle(fontString, style)
  local look = Style.TEXT[style]
  Api.setFont(fontString, Style.FONT[look[1]], look[2])
end

-- One line of text that is cut short with an ellipsis when it does not fit, in a style and a colour of the
-- window. Every text has a shadow, which is what lets it stand on the dark ground.
---@param parent RaidNightRegionParent
---@param style RaidNightTextStyle
---@param color RaidNightRGBA?
---@param justify string? LEFT when not given
---@return ForeverFontString
function Widgets.fontString(parent, style, color, justify)
  local fontString = parent:CreateFontString(nil, "OVERLAY", "GameFontHighlight")
  Widgets.setStyle(fontString, style)
  fontString:SetJustifyH(justify or "LEFT")
  fontString:SetWordWrap(false)
  fontString:SetShadowColor(0, 0, 0, 0.85)
  fontString:SetShadowOffset(1, -1)
  if color then
    fontString:SetTextColor(color[1], color[2], color[3])
  end
  return fontString
end

-- A heading in capitals: the game has no letter spacing, so the capitals alone make it one.
---@param text string?
---@return string
function Widgets.caps(text)
  return (text or ""):upper()
end

---@param fontString ForeverFontString
---@param color RaidNightRGBA
function Widgets.textColor(fontString, color)
  fontString:SetTextColor(color[1], color[2], color[3])
end

-- Places a text inside `parent` from `left` to `right` (both from the parent's left edge), `down` below its top.
-- Both anchors are top corners: an anchor on a side's middle would also fix the text's height, by the parent's.
---@param fontString ForeverFontString
---@param parent RaidNightRegionParent
---@param left number
---@param right number
---@param down number
function Widgets.span(fontString, parent, left, right, down)
  fontString:SetPoint("TOPLEFT", parent, "TOPLEFT", left, -down)
  fontString:SetPoint("TOPRIGHT", parent, "TOPLEFT", right, -down)
end

-- Places a text on the line of `other`, `gap` after its end, and lets it be `room` wide at most (never less than
-- nothing): what does not fit is cut short. `lift` raises a smaller text so that the two stand on one line.
---@param fontString ForeverFontString
---@param other ForeverFontString
---@param gap number
---@param room number
---@param lift number?
function Widgets.after(fontString, other, gap, room, lift)
  fontString:SetPoint("BOTTOMLEFT", other, "BOTTOMRIGHT", gap, lift or 0)
  fontString:SetWidth(math.max(1, room))
end

-- The size nearest to `size` that covers whole pixels of the screen, so that things of one size all look the same.
---@param frame table
---@param size number
---@return number
function Widgets.whole(frame, size)
  local line = Api.lineWidth(frame)
  return math.max(1, math.floor(size / line + 0.5)) * line
end

-- Puts a frame `left` and `top` from the top left corner of `parent`, with all four of its edges on pixels.
---@param frame RaidNightRegionParent
---@param parent RaidNightRegionParent
---@param left number
---@param top number
---@param width number
---@param height number
function Widgets.place(frame, parent, left, top, width, height)
  local fromLeft, fromTop = Api.snap(frame, left), Api.snap(frame, top)
  frame:ClearAllPoints()
  frame:SetPoint("TOPLEFT", parent, "TOPLEFT", fromLeft, -fromTop)
  frame:SetSize(Api.snap(frame, left + width) - fromLeft, Api.snap(frame, top + height) - fromTop)
end

-- Puts a small framed thing `left` from the start of a row, in the middle of its height, on pixels.
---@param frame RaidNightRegionParent
---@param row RaidNightRegionParent
---@param left number
function Widgets.middle(frame, row, left)
  local down = Api.snap(frame, (row:GetHeight() - frame:GetHeight()) / 2)
  frame:ClearAllPoints()
  frame:SetPoint("TOPLEFT", row, "TOPLEFT", Api.snap(frame, left), -down)
end

-- Makes hairlines `thick` units thick: the two lying ones higher, the two standing ones wider.
---@param lines ForeverTexture[] as Widgets.outline made them
---@param thick number
function Widgets.thicken(lines, thick)
  lines[1]:SetHeight(thick)
  lines[2]:SetHeight(thick)
  lines[3]:SetWidth(thick)
  lines[4]:SetWidth(thick)
end

-- A hairline along one side of a frame. `side` is TOP, BOTTOM, LEFT or RIGHT.
---@param parent RaidNightRegionParent
---@param side string
---@param color RaidNightRGBA
---@param layer string?
---@return ForeverTexture
function Widgets.hairline(parent, side, color, layer)
  local line = Widgets.texture(parent, layer or "BORDER", color)
  local upright = side == "LEFT" or side == "RIGHT"
  local first = upright and ("TOP" .. side) or (side .. "LEFT")
  local second = upright and ("BOTTOM" .. side) or (side .. "RIGHT")
  line:SetPoint(first, parent, first, 0, 0)
  line:SetPoint(second, parent, second, 0, 0)
  if upright then
    line:SetWidth(Api.lineWidth(parent))
  else
    line:SetHeight(Api.lineWidth(parent))
  end
  return line
end

-- Four hairlines around a frame. Returns them, so their colour can change.
---@param parent RaidNightRegionParent
---@param color RaidNightRGBA
---@param layer string?
---@return ForeverTexture[]
function Widgets.outline(parent, color, layer)
  local lines = {}
  for index, side in ipairs({ "TOP", "BOTTOM", "LEFT", "RIGHT" }) do
    lines[index] = Widgets.hairline(parent, side, color, layer)
  end
  return lines
end

---@param lines ForeverTexture[]
---@param color RaidNightRGBA
function Widgets.paint(lines, color)
  for i = 1, #lines do
    Widgets.fill(lines[i], color)
  end
end

---@type table<string, string|false> the game's colour of each class as six hex digits, asked for once
local classHex = {}

-- A share of a colour from 0 to 1 as a whole number from 0 to 255.
---@param share number
---@return integer
local function byte(share)
  return math.floor(math.max(0, math.min(1, share)) * 255 + 0.5)
end

---@param class string?
---@return string?
local function hexOf(class)
  if not class then
    return nil
  end
  if classHex[class] == nil then
    local red, green, blue = Api.classColor(class)
    if red and green and blue then
      classHex[class] = string.format("%02x%02x%02x", byte(red), byte(green), byte(blue))
    else
      classHex[class] = false
    end
  end
  return classHex[class] or nil
end

-- Parts as one coloured text: a part with a class in the game's colour for it, one with a tone in that colour.
-- An ability is a link, which the row it stands on answers to.
---@param parts RaidNightPart[]
---@return string
function Widgets.rich(parts)
  local out = {}
  for i = 1, #parts do
    local part = parts[i]
    local hex = hexOf(part.class) or (part.tone and Text.COLORS[part.tone])
    local text = part.spell and ("|Hspell:" .. part.spell.id .. "|h" .. part.text .. "|h") or part.text
    out[i] = hex and Text.color(hex, text) or text
  end
  return table.concat(out)
end

-- Lets the mouse wheel move a scroll frame, without going past either end. `range` says how far it goes, when that is
-- not all that the game would scroll.
---@param scroll ForeverScrollFrame
---@param range (fun(): number)?
function Widgets.wheelScroll(scroll, range)
  scroll:EnableMouseWheel(true)
  scroll:SetScript("OnMouseWheel", function(self, delta)
    local max = range and range() or self:GetVerticalScrollRange() or 0
    local to = (self:GetVerticalScroll() or 0) - delta * 40
    self:SetVerticalScroll(Api.snap(self, math.max(0, math.min(max, to))))
  end)
end

-- Frames that are made once and used again on every redraw. `take` gives the next one, making it when there is
-- none left; `rest` hides the ones a shorter view did not take, and starts over.
---@generic T
---@param create fun(): T
---@return { take: (fun(): T), rest: fun() }
function Widgets.pool(create)
  local made, used = {}, 0
  return {
    take = function()
      used = used + 1
      if not made[used] then
        made[used] = create()
      end
      made[used]:Show()
      return made[used]
    end,
    rest = function()
      for i = used + 1, #made do
        made[i]:Hide()
      end
      used = 0
    end,
  }
end
