-- The raid's groups as boxes side by side: up to five names each, in the colour of their class. A player who sits
-- in another group right now has that group's number beside the name.
local _, ns = ...
---@class UIWindowRoster
local Roster = ns.module("UI.Window.Roster")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type CoreText
local Text = ns.module("Core.Text")

---@class RaidNightSeatLine
---@field name ForeverFontString
---@field from ForeverFontString

---@class RaidNightGroupFrame: ForeverFrame
---@field title ForeverFontString
---@field seats RaidNightSeatLine[]

local COLOR = Style.COLOR
local SEATS, GAP = 5, 8
local SEAT_HEIGHT, TITLE_HEIGHT, PAD = 14, 18, 8
local BOX_HEIGHT = TITLE_HEIGHT + SEATS * SEAT_HEIGHT + PAD

---@type { take: (fun(): RaidNightGroupFrame), rest: fun() }
local boxes

---@return RaidNightGroupFrame
local function create()
  ---@type RaidNightGroupFrame
  local box = CreateFrame("Frame", nil, Canvas.content())
  Widgets.texture(box, "BACKGROUND", COLOR.raised):SetAllPoints(box)
  box.title = Widgets.fontString(box, "GameFontHighlightSmall", COLOR.dim)
  box.title:SetPoint("TOPLEFT", box, "TOPLEFT", PAD, -5)
  box.seats = {}
  for i = 1, SEATS do
    local down = TITLE_HEIGHT + (i - 1) * SEAT_HEIGHT
    local from = Widgets.fontString(box, "GameFontHighlightSmall", COLOR.brass, "RIGHT")
    from:SetPoint("TOPRIGHT", box, "TOPRIGHT", -PAD, -down)
    local name = Widgets.fontString(box, "GameFontHighlightSmall", COLOR.ivory)
    name:SetPoint("TOPLEFT", box, "TOPLEFT", PAD, -down)
    name:SetPoint("TOPRIGHT", from, "TOPLEFT", -4, 0)
    box.seats[i] = { name = name, from = from }
  end
  return box
end

function Roster.build()
  boxes = Widgets.pool(create)
end

function Roster.rest()
  boxes.rest()
end

-- `short` shows first names only: four boxes side by side have no room for full names.
---@param box RaidNightGroupFrame
---@param group RaidNightGroupBox
---@param short boolean
local function fill(box, group, short)
  box.title:SetText("Group " .. group.number)
  for i = 1, SEATS do
    local seat = group.seats[i]
    local line = box.seats[i]
    local name = seat and (short and Text.firstWord(seat.name) or seat.name)
    line.name:SetText(seat and Widgets.rich({ { text = name, class = seat.class } }) or "")
    line.from:SetText(seat and seat.from and ("from " .. seat.from) or "")
  end
end

-- The groups that have someone in them: an empty group is not drawn.
---@param groups RaidNightGroupBox[]
---@return RaidNightGroupBox[]
local function seated(groups)
  local out = {}
  for i = 1, #groups do
    if #groups[i].seats > 0 then
      out[#out + 1] = groups[i]
    end
  end
  return out
end

-- Draws the groups `top` below the canvas's top: two to four boxes in a row, as many rows as it takes.
---@param block RaidNightBlock
---@param top number
---@return number
function Roster.draw(block, top)
  local groups = seated(block.groups or {})
  local columns = math.max(2, math.min(4, #groups))
  local width = (Style.INNER - (columns - 1) * GAP) / columns
  for i = 1, #groups do
    local box = boxes.take()
    local column, line = (i - 1) % columns, math.floor((i - 1) / columns)
    box:ClearAllPoints()
    box:SetPoint("TOPLEFT", Canvas.content(), "TOPLEFT", column * (width + GAP), -(top + line * (BOX_HEIGHT + GAP)))
    box:SetSize(width, BOX_HEIGHT)
    fill(box, groups[i], columns > 3)
  end
  local lines = math.ceil(#groups / columns)
  return lines * (BOX_HEIGHT + GAP)
end
