-- One row of a view: the frame every line of text is drawn on. It carries the texts a row can have (a label in a
-- column of its own, the words, a sentence under them, a value at the right) and the small pieces a line of a
-- list can have (a class tile, a role picture, a plaque). A block places the ones it uses; the others stay empty.
-- The mouse on a row that is about an item shows the game's tooltip for it, and so does the mouse on an ability.
local _, ns = ...
---@class UIWindowRows
---@field LINE number the height of a line in a panel
---@field DENSE number the same in a long list
---@field PAD number what a panel keeps free at its sides
local Rows = ns.module("UI.Window.Rows")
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

---@class RaidNightRow: ForeverFrame
---@field rule ForeverTexture a quiet line along its top
---@field glow ForeverTexture under the mouse, on a row about an item
---@field heading ForeverFontString
---@field strong ForeverFontString
---@field text ForeverFontString
---@field prose ForeverFontString the one text that may take several lines
---@field label ForeverFontString
---@field note ForeverFontString
---@field value ForeverFontString
---@field tile RaidNightTileFrame
---@field pill RaidNightPillFrame
---@field role ForeverTexture
---@field link string the item's link, for the tooltip; "" when the row is not about an item
---@field itemName string
---@field spells table<string, RaidNightBossSpell> the abilities its words link to, by link

Rows.LINE, Rows.DENSE = 32, 28
Rows.PAD = 12

local COLOR = Style.COLOR
local LABEL_WIDTH, TILE, ROLE, ROLE_AT = 108, 18, 13, 178
local LEADING, PROSE_PAD = 4, 10 -- between the lines of a text, and above and below it

---@type { take: (fun(): RaidNightRow), rest: fun() }
local rows

---@param row RaidNightRow
local function addTexts(row)
  row.heading = Widgets.fontString(row, "heading", COLOR.bright)
  row.strong = Widgets.fontString(row, "strong", COLOR.bright)
  row.text = Widgets.fontString(row, "body", COLOR.ivory)
  row.prose = Widgets.fontString(row, "body", COLOR.ivory)
  row.prose:SetWordWrap(true)
  row.prose:SetSpacing(LEADING)
  row.label = Widgets.fontString(row, "small", COLOR.dim)
  row.note = Widgets.fontString(row, "small", COLOR.dim)
  row.value = Widgets.fontString(row, "sub", COLOR.muted, "RIGHT")
end

---@return RaidNightRow
local function create()
  ---@type RaidNightRow
  local row = CreateFrame("Frame", nil, Canvas.content())
  row:SetFrameLevel(Canvas.content():GetFrameLevel() + 2)
  row.link, row.itemName, row.spells = "", "", {}
  row.rule = Widgets.hairline(row, "TOP", COLOR.rule)
  row.glow = Paint.rect(row, "BACKGROUND", 0, COLOR.hover)
  row.glow:Hide()
  addTexts(row)
  row.tile = Pieces.tile(row, TILE)
  row.pill = Pieces.pill(row)
  row.role = Paint.picture(row, "ARTWORK", "role-damage", ROLE, COLOR.dim)
  row:SetScript("OnEnter", function(self)
    if self.link ~= "" then
      self.glow:Show()
      Api.showItemTooltip(self, self.link, self.itemName)
    end
  end)
  row:SetScript("OnLeave", function(self)
    self.glow:Hide()
    Api.hideTooltip()
  end)
  row:SetHyperlinksEnabled(true)
  row:SetScript("OnHyperlinkEnter", function(self, link)
    local spell = self.spells[link]
    if spell then
      Api.showSpellTooltip(self, spell.id, spell.name, spell.note)
    end
  end)
  row:SetScript("OnHyperlinkLeave", Api.hideTooltip)
  return row
end

function Rows.build()
  rows = Widgets.pool(create)
end

function Rows.rest()
  rows.rest()
end

-- A row at `left` and `top` of the canvas, `width` wide and `height` high, with nothing in it yet.
---@param top number
---@param left number
---@param width number
---@param height number
---@return RaidNightRow
function Rows.take(top, left, width, height)
  local row = rows.take()
  Widgets.place(row, Canvas.content(), left, top, width, height)
  for _, fontString in ipairs({ row.heading, row.strong, row.text, row.prose, row.label, row.note, row.value }) do
    fontString:ClearAllPoints()
    fontString:SetWidth(0) -- as wide as its anchors or its text make it
    fontString:SetText("")
  end
  row.text:SetJustifyH("LEFT")
  Widgets.textColor(row.text, COLOR.ivory)
  row.rule:Hide()
  row.glow:Hide()
  row.tile:Hide()
  row.pill:Hide()
  row.role:Hide()
  row.link, row.itemName, row.spells = "", "", {}
  row:EnableMouse(false) -- only a row with a tooltip takes the mouse: the others let the window be dragged
  return row
end

-- Puts a text in a row from `left` to `right` (both from the row's left edge), `down` below its top.
---@param row RaidNightRow
---@param fontString ForeverFontString
---@param left number
---@param right number
---@param down number
---@param text string
function Rows.put(row, fontString, left, right, down, text)
  Widgets.span(fontString, row, left, math.max(left + 1, right), down)
  fontString:SetText(text)
end

-- The buttons of a block at the row's right end. Returns where the first one starts, from the row's left edge:
-- the room that is left for words ends a little before it.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param edge number the right end, from the row's left edge
---@param height number
---@param small boolean
---@return number
local function buttonsOf(block, top, left, edge, height, small)
  local specs = block.buttons or { block.button }
  if #specs == 0 then
    return edge
  end
  local joined = specs[1].style == "on" or specs[1].style == "off"
  return Canvas.buttons(specs, left + edge, top, height, { small = small, joined = joined }) - left - 10
end

-- The pieces before the words of a line: the label's column and the class tile. Returns where the words start.
---@param row RaidNightRow
---@param block RaidNightBlock
---@param at number
---@param height number
---@return number
local function lead(row, block, at, height)
  if block.label then
    Rows.put(row, row.label, at, at + LABEL_WIDTH - 8, (height - 11) / 2, block.label)
    at = at + LABEL_WIDTH
  end
  if block.tile then
    Pieces.setTile(row.tile, block.tile ~= "" and block.tile or nil)
    Widgets.middle(row.tile, row, at)
    row.tile:Show()
    at = at + TILE + 10
  end
  return at
end

-- The pieces after the words of a line: the plaque right behind them, and the role in a column of its own.
---@param row RaidNightRow
---@param block RaidNightBlock
---@param at number where the words start
---@param pad number
local function trail(row, block, at, pad)
  if block.pill then
    Pieces.setPill(row.pill, block.pill.text, block.pill.look)
    local words = math.ceil(row.text:GetStringWidth() or 0)
    Widgets.middle(row.pill, row, at + words + (words > 0 and 7 or 0))
    row.pill:Show()
  end
  if block.role then
    row.role:SetTexture(Api.texturePath("role-" .. block.role))
    row.role:SetPoint("LEFT", row, "LEFT", pad + ROLE_AT, 0)
    row.role:Show()
  end
end

-- A line of a panel is higher than one that stands alone, and one with a button is as high as the button needs.
---@param block RaidNightBlock
---@param inPanel boolean
---@return number
local function lineHeight(block, inPanel)
  if inPanel then
    return block.dense and Rows.DENSE or Rows.LINE
  end
  return (block.button or block.buttons) and Style.BUTTON_HEIGHT + 4 or 24
end

-- Lets the abilities in a line's words answer to the mouse.
---@param row RaidNightRow
---@param parts RaidNightPart[]
local function linkSpells(row, parts)
  for _, part in ipairs(parts) do
    if part.spell then
      row.spells["spell:" .. part.spell.id] = part.spell
      row:EnableMouse(true)
    end
  end
end

-- One line: a label, a tile, the words, a plaque, a role, a value and buttons, whichever of them it has.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@param inPanel boolean? a line of a panel is higher, and keeps the panel's sides free
---@param ruled boolean? with a quiet line above it
---@return number
function Rows.line(block, top, left, width, inPanel, ruled)
  local height = lineHeight(block, inPanel == true)
  local pad = inPanel and Rows.PAD or 0
  local row = Rows.take(top, left, width, height)
  row.rule:SetShown(ruled == true)
  local right = buttonsOf(block, top, left, width - pad, height, inPanel == true)
  if block.right then
    local parts = block.right[1] and block.right or { block.right }
    Rows.put(row, row.value, pad, right, (height - 12) / 2, Widgets.rich(parts))
    right = right - math.ceil(row.value:GetStringWidth() or 0) - 12
  end
  local at = lead(row, block, pad, height)
  Rows.put(row, row.text, at, right, (height - 13) / 2, Widgets.rich(block.parts or {}))
  trail(row, block, at, pad)
  linkSpells(row, block.parts or {})
  if block.item then
    row.link, row.itemName = "item:" .. block.item.id, block.item.name
    row:EnableMouse(true)
  end
  return height
end

-- A text as high as its lines need, with a label beside its first line.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@param inPanel boolean?
---@param ruled boolean?
---@return number
function Rows.prose(block, top, left, width, inPanel, ruled)
  local pad = inPanel and Rows.PAD or 0
  local row = Rows.take(top, left, width, Rows.LINE)
  row.rule:SetShown(ruled == true)
  local at = lead(row, block, pad, 13 + PROSE_PAD * 2)
  row.prose:SetPoint("TOPLEFT", row, "TOPLEFT", at, -PROSE_PAD)
  row.prose:SetWidth(width - pad - at) -- the width comes first: the height follows from it
  row.prose:SetText(Widgets.rich(block.parts or {}))
  linkSpells(row, block.parts or {})
  local height = math.ceil(row.prose:GetStringHeight() or 0) + PROSE_PAD * 2
  Widgets.place(row, Canvas.content(), left, top, width, height)
  return height
end

-- A thing to decide: its name, a sentence under it, and its buttons at the right.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@param inPanel boolean?
---@param ruled boolean?
---@return number
function Rows.setting(block, top, left, width, inPanel, ruled)
  local height = 52
  local pad = inPanel and Rows.PAD or 0
  local row = Rows.take(top, left, width, height)
  row.rule:SetShown(ruled == true)
  local right = buttonsOf(block, top, left, width - pad, height, false)
  Rows.put(row, row.strong, pad, right, 10, block.text or "")
  Rows.put(row, row.note, pad, right, 30, block.note or "")
  return height
end
