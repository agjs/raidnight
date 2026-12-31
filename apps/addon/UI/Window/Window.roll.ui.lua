-- A roll inside the card of its item: the line that says how long it still runs with a thin bar under it, the
-- small headings of its tiers, and one row for each roller with position, class tile, name, plaques, a thin bar
-- and the number. The roll that leads has a band of brass behind it, the player's own a band of light.
local _, ns = ...
---@class UIWindowRoll
local Roll = ns.module("UI.Window.Roll")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type UIWindowPieces
local Pieces = ns.module("UI.Window.Pieces")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type ServicesApi
local Api = ns.module("Services.Api")

---@class RaidNightRollRowFrame: ForeverFrame
---@field band ForeverTexture behind a row that leads, or that is the player's
---@field cap ForeverFontString
---@field words ForeverFontString
---@field place ForeverFontString
---@field tile RaidNightTileFrame
---@field name ForeverFontString
---@field pills RaidNightPillFrame[]
---@field value ForeverFontString
---@field track ForeverTexture
---@field fill ForeverTexture

local COLOR = Style.COLOR
local PAD, BAR = 12, 96
---@type RaidNightRGBA
local NONE = { 0, 0, 0, 0 }
---@type RaidNightRGBA
local LEADS, MINE = { 0.831, 0.702, 0.42, 0.14 }, { 0.941, 0.902, 0.82, 0.09 }

---@type { take: (fun(): RaidNightRollRowFrame), rest: fun() }
local rows

---@return RaidNightRollRowFrame
local function create()
  ---@type RaidNightRollRowFrame
  local row = CreateFrame("Frame", nil, Canvas.content())
  row:SetFrameLevel(Canvas.content():GetFrameLevel() + 2)
  row.band = Paint.rect(row, "BACKGROUND", 0, NONE)
  row.cap = Widgets.fontString(row, "cap", COLOR.muted)
  row.words = Widgets.fontString(row, "small", COLOR.muted)
  row.place = Widgets.fontString(row, "strong", COLOR.muted, "CENTER")
  row.tile = Pieces.tile(row, 18)
  row.name = Widgets.fontString(row, "strong", COLOR.ivory)
  row.pills = { Pieces.pill(row), Pieces.pill(row), Pieces.pill(row) }
  row.value = Widgets.fontString(row, "strong", COLOR.bright, "RIGHT")
  row.track = Widgets.texture(row, "BORDER", COLOR.well)
  row.fill = Widgets.texture(row, "ARTWORK", COLOR.brass)
  return row
end

function Roll.build()
  rows = Widgets.pool(create)
end

function Roll.rest()
  rows.rest()
end

-- A row at its place with nothing in it yet.
---@param top number
---@param left number
---@param width number
---@param height number
---@return RaidNightRollRowFrame
local function take(top, left, width, height)
  local row = rows.take()
  Widgets.place(row, Canvas.content(), left, top, width, height)
  for _, fontString in ipairs({ row.cap, row.words, row.place, row.name, row.value }) do
    fontString:ClearAllPoints()
    fontString:SetWidth(0)
    fontString:SetText("")
  end
  Paint.fill(row.band, NONE)
  row.tile:Hide()
  for _, pill in ipairs(row.pills) do
    pill:Hide()
  end
  row.track:Hide()
  row.fill:Hide()
  return row
end

-- A thin bar from `left`, `wide` long and `high` thick, `down` below the row's top, filled to a share of it.
---@param row RaidNightRollRowFrame
---@param left number
---@param down number
---@param wide number
---@param high number
---@param share number
local function bar(row, left, down, wide, high, share)
  high = Widgets.whole(row, high)
  left, down, wide = Api.snap(row, left), Api.snap(row, down), Api.snap(row, wide)
  row.track:ClearAllPoints()
  row.track:SetPoint("TOPLEFT", row, "TOPLEFT", left, -down)
  row.track:SetSize(wide, high)
  row.track:Show()
  local filled = wide * math.max(0, math.min(1, share))
  row.fill:ClearAllPoints()
  row.fill:SetPoint("TOPLEFT", row, "TOPLEFT", left, -down)
  row.fill:SetSize(math.max(1, filled), high)
  row.fill:SetShown(filled >= 1)
end

-- How long the roll still runs: a line of words over a bar that empties.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@return number
function Roll.timer(block, top, left, width)
  local row = take(top, left, width, 30)
  Widgets.span(row.words, row, PAD, width - PAD, 2)
  row.words:SetText(block.text or "")
  Paint.fill(row.fill, COLOR.ivory)
  bar(row, PAD, 20, width - PAD * 2, 4, block.share or 0)
  return 30
end

-- The heading of a tier, with a quiet note behind it.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@return number
function Roll.tier(block, top, left, width)
  local row = take(top, left, width, 26)
  row.cap:SetPoint("TOPLEFT", row, "TOPLEFT", PAD, -10)
  row.cap:SetText(Widgets.caps(block.text))
  Widgets.after(row.words, row.cap, 8, width - PAD * 2 - (row.cap:GetStringWidth() or 0) - 8, -1)
  row.words:SetText(block.note and ("\194\183 " .. block.note) or "")
  return 26
end

-- The plaques behind a roller's name, then the note. Returns nothing: every piece hangs on the one before it.
---@param row RaidNightRollRowFrame
---@param block RaidNightBlock
local function behindName(row, block)
  local at = 62 + math.ceil(row.name:GetStringWidth() or 0) + 7
  for index = 1, #row.pills do
    local pill = (block.pills or {})[index]
    if pill then
      local wide = Pieces.setPill(row.pills[index], pill.text, pill.look)
      Widgets.middle(row.pills[index], row, at)
      row.pills[index]:Show()
      at = at + wide + 5
    end
  end
  row.words:SetPoint("LEFT", row, "LEFT", at + 2, 0)
  row.words:SetText(block.note or "")
end

-- The band behind a row: brass for the roll that leads, light for the player's own, else none.
---@param block RaidNightBlock
---@return RaidNightRGBA
local function bandOf(block)
  if block.lead then
    return LEADS
  end
  return block.mine and MINE or NONE
end

-- The start of a roller's row: position, class tile and name.
---@param row RaidNightRollRowFrame
---@param block RaidNightBlock
local function whoRolled(row, block)
  row.place:SetPoint("LEFT", row, "LEFT", PAD, 0)
  row.place:SetWidth(18)
  row.place:SetText(block.place or "")
  Pieces.setTile(row.tile, block.tile ~= "" and block.tile or nil)
  Widgets.middle(row.tile, row, 36)
  row.tile:Show()
  row.name:SetPoint("LEFT", row, "LEFT", 62, 0)
  row.name:SetText(Widgets.rich(block.parts or {}))
end

-- One roller: position, class tile, name, plaques, a bar as long as the roll is high, and the number.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@return number
function Roll.rank(block, top, left, width)
  local row = take(top, left, width, 25)
  Paint.fill(row.band, bandOf(block))
  whoRolled(row, block)
  behindName(row, block)
  row.value:SetPoint("RIGHT", row, "LEFT", width - PAD, 0)
  row.value:SetText(block.value or "")
  Widgets.textColor(row.value, block.dim and COLOR.muted or COLOR.bright)
  Paint.fill(row.fill, block.dim and COLOR.dim or COLOR.brass)
  bar(row, width - PAD - 46 - BAR, 11, BAR, 3, block.share or 0)
  return 25
end
