-- The small things of the design that are more than a text: a plaque, an attendance bar, a class tile, and the
-- sunken look of a panel. Each is made once by whoever shows it, and set again on every redraw.
local _, ns = ...
---@class UIWindowPieces
---@field PILL_HEIGHT number
---@field BAR_WIDTH number
local Pieces = ns.module("UI.Window.Pieces")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type ServicesApi
local Api = ns.module("Services.Api")

---@class RaidNightPillFrame: ForeverFrame
---@field label ForeverFontString
---@field edge ForeverTexture
---@field fill ForeverTexture

---@class RaidNightBarFrame: ForeverFrame
---@field fill ForeverTexture

---@class RaidNightTileFrame: ForeverFrame
---@field fill ForeverTexture
---@field letter ForeverFontString

Pieces.PILL_HEIGHT = 16
Pieces.BAR_WIDTH = 168

local COLOR = Style.COLOR
-- A plaque is dark with gold words, or gold with dark words for the one thing a list is about ("You").
---@type table<RaidNightPillLook, { edge: RaidNightRGBA, fill: RaidNightRGBA[], text: RaidNightRGBA, shadow: number }>
local PILL = {
  dark = {
    edge = COLOR.line,
    fill = { { 0.18, 0.153, 0.098 }, { 0.09, 0.075, 0.047 } },
    text = COLOR.gold,
    shadow = 1,
  },
  gold = {
    edge = { 0.98, 0.91, 0.69 },
    fill = { { 0.965, 0.871, 0.588 }, { 0.604, 0.478, 0.204 } },
    text = COLOR.ink,
    shadow = 0,
  },
}

-- A plaque: a few words in a small framed box.
---@param parent RaidNightRegionParent
---@return RaidNightPillFrame
function Pieces.pill(parent)
  ---@type RaidNightPillFrame
  local pill = CreateFrame("Frame", nil, parent)
  local line = Api.lineWidth(pill)
  pill:SetHeight(Widgets.whole(pill, Pieces.PILL_HEIGHT))
  Paint.rect(pill, "BACKGROUND", 0, COLOR.black)
  pill.edge = Paint.rect(pill, "BACKGROUND", 1, COLOR.line, line)
  pill.fill = pill:CreateTexture(nil, "BACKGROUND", nil, 2)
  Paint.inset(pill.fill, pill, line * 2)
  pill.label = Widgets.fontString(pill, "pill", COLOR.gold, "CENTER")
  pill.label:SetPoint("CENTER", pill, "CENTER", 0, 0)
  return pill
end

-- Makes a plaque say `text`. Returns its width, which follows its words.
---@param pill RaidNightPillFrame
---@param text string
---@param look RaidNightPillLook?
---@return number
function Pieces.setPill(pill, text, look)
  local colors = PILL[look or "dark"]
  Paint.fill(pill.edge, colors.edge)
  Api.gradient(pill.fill, colors.fill[1], colors.fill[2])
  Widgets.textColor(pill.label, colors.text)
  pill.label:SetShadowOffset(colors.shadow, -colors.shadow)
  pill.label:SetText(text)
  local width = Api.snap(pill, math.ceil(pill.label:GetStringWidth() or 0) + 14)
  pill:SetWidth(width)
  return width
end

-- A bar that fills from the left: how many of the raid are here.
---@param parent RaidNightRegionParent
---@return RaidNightBarFrame
function Pieces.bar(parent)
  ---@type RaidNightBarFrame
  local bar = CreateFrame("Frame", nil, parent)
  local line = Api.lineWidth(bar)
  bar:SetSize(Api.snap(bar, Pieces.BAR_WIDTH), Widgets.whole(bar, 10))
  Paint.rect(bar, "BACKGROUND", 0, { 0.353, 0.325, 0.275 }, -line)
  Paint.rect(bar, "BACKGROUND", 1, COLOR.black)
  Paint.rect(bar, "BACKGROUND", 2, COLOR.well, line)
  bar.fill = bar:CreateTexture(nil, "BORDER")
  Api.gradient(bar.fill, { 0.953, 0.851, 0.541 }, { 0.561, 0.455, 0.212 })
  bar.fill:SetPoint("TOPLEFT", bar, "TOPLEFT", line, -line)
  bar.fill:SetHeight(bar:GetHeight() - line * 2)
  return bar
end

-- Fills a bar to a share from 0 to 1.
---@param bar RaidNightBarFrame
---@param share number
function Pieces.setBar(bar, share)
  local width = (Pieces.BAR_WIDTH - Api.lineWidth(bar) * 2) * math.max(0, math.min(1, share))
  bar.fill:SetShown(width >= 1)
  bar.fill:SetWidth(math.max(1, width))
end

-- A class's tile: a small square in the class's colour with its first letter. The game's own class pictures are
-- not asked for: this client does not say that it has them.
---@param parent RaidNightRegionParent
---@param size number
---@return RaidNightTileFrame
function Pieces.tile(parent, size)
  ---@type RaidNightTileFrame
  local tile = CreateFrame("Frame", nil, parent)
  local whole = Widgets.whole(tile, size)
  tile:SetSize(whole, whole)
  Paint.rect(tile, "BACKGROUND", 0, COLOR.black)
  tile.fill = Paint.rect(tile, "BACKGROUND", 1, COLOR.dim, Api.lineWidth(tile))
  tile.letter = Widgets.fontString(tile, "pill", COLOR.ink, "CENTER")
  tile.letter:SetShadowOffset(0, 0)
  tile.letter:SetPoint("CENTER", tile, "CENTER", 0, 0)
  return tile
end

---@param tile RaidNightTileFrame
---@param class string? the game's token for the class: "WARRIOR"
function Pieces.setTile(tile, class)
  local red, green, blue = Api.classColor(class)
  Paint.fill(tile.fill, red and { red, green, blue } or COLOR.dim)
  tile.letter:SetText(class and class:sub(1, 1) or "?")
end

-- The look of a panel: sunken, with a black rim and a line of light under it. Returns the rim, which the card of
-- the item being dealt with paints in brass.
---@param frame ForeverFrame
---@return ForeverTexture
function Pieces.sink(frame)
  local line = Api.lineWidth(frame)
  local rim = Paint.rect(frame, "BACKGROUND", 0, COLOR.black)
  Paint.fade(frame, "BACKGROUND", 1, Style.PANEL, line)
  local light = frame:CreateTexture(nil, "BACKGROUND", nil, 0)
  light:SetColorTexture(1, 1, 1, 0.07)
  light:SetPoint("TOPLEFT", frame, "BOTTOMLEFT", 0, 0)
  light:SetPoint("TOPRIGHT", frame, "BOTTOMRIGHT", 0, 0)
  light:SetHeight(line)
  return rim
end
