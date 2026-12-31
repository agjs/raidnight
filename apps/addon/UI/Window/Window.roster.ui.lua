-- The raid's groups as boxes, two side by side: up to five names each, in the colour of their class, with the
-- picture of their role before the name. A player who sits in another group right now has "from" and that group's
-- number on a plaque at the right; the player's own name has "You" behind it.
local _, ns = ...
---@class UIWindowRoster
local Roster = ns.module("UI.Window.Roster")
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

---@class RaidNightSeatLine
---@field role ForeverTexture
---@field name ForeverFontString
---@field pill RaidNightPillFrame
---@field down number how far the seat is below the box's top

---@class RaidNightGroupFrame: ForeverFrame
---@field title ForeverFontString
---@field count ForeverFontString
---@field seats RaidNightSeatLine[]

local COLOR = Style.COLOR
local SEATS, GAP, COLUMNS = 5, 8, 2
local SEAT_HEIGHT, TITLE_HEIGHT, PAD, ROLE = 22, 26, 9, 13

---@type { take: (fun(): RaidNightGroupFrame), rest: fun() }
local boxes

---@param box RaidNightGroupFrame
---@param index integer
---@return RaidNightSeatLine
local function seatLine(box, index)
  local down = TITLE_HEIGHT + 6 + (index - 1) * SEAT_HEIGHT
  local role = Paint.picture(box, "ARTWORK", "role-damage", ROLE, COLOR.dim)
  role:SetPoint("TOPLEFT", box, "TOPLEFT", PAD, -(down + 4))
  local name = Widgets.fontString(box, "strong", COLOR.ivory)
  name:SetPoint("TOPLEFT", box, "TOPLEFT", PAD + ROLE + 7, -(down + 4))
  local pill = Pieces.pill(box)
  return { role = role, name = name, pill = pill, down = down }
end

---@return RaidNightGroupFrame
local function create()
  ---@type RaidNightGroupFrame
  local box = CreateFrame("Frame", nil, Canvas.content())
  box:SetFrameLevel(Canvas.content():GetFrameLevel() + 2)
  Pieces.sink(box)
  local line = Api.lineWidth(box)
  local band = box:CreateTexture(nil, "BORDER")
  Paint.fill(band, COLOR.raised)
  band:SetPoint("TOPLEFT", box, "TOPLEFT", line, -line)
  band:SetPoint("TOPRIGHT", box, "TOPRIGHT", -line, -line)
  band:SetHeight(TITLE_HEIGHT - line)
  local rule, head = Widgets.texture(box, "ARTWORK", COLOR.rule), Api.snap(box, TITLE_HEIGHT)
  rule:SetPoint("TOPLEFT", box, "TOPLEFT", line, -head)
  rule:SetPoint("TOPRIGHT", box, "TOPRIGHT", -line, -head)
  rule:SetHeight(line)
  box.title = Widgets.fontString(box, "cap", COLOR.muted)
  box.title:SetPoint("TOPLEFT", box, "TOPLEFT", PAD, -8)
  box.count = Widgets.fontString(box, "small", COLOR.dim, "RIGHT")
  box.count:SetPoint("TOPRIGHT", box, "TOPRIGHT", -PAD, -8)
  box.seats = {}
  for index = 1, SEATS do
    box.seats[index] = seatLine(box, index)
  end
  return box
end

function Roster.build()
  boxes = Widgets.pool(create)
end

function Roster.rest()
  boxes.rest()
end

-- The plaque of a seat: "You" right behind the name, or where the player sits now at the box's right edge.
---@param box RaidNightGroupFrame
---@param line RaidNightSeatLine
---@param seat RaidNightSeat
---@param width number
local function plaque(box, line, seat, width)
  line.pill:SetShown(seat.you == true or seat.from ~= nil)
  local start = PAD + ROLE + 7
  local room, at = width - start - PAD, 0
  if seat.you then
    local taken = Pieces.setPill(line.pill, "You", "gold")
    room = room - taken - 6
    local words = math.min(room, math.ceil(line.name:GetUnboundedStringWidth() or 0))
    at = words + 6
  elseif seat.from then
    local taken = Pieces.setPill(line.pill, "from " .. seat.from)
    at = room - taken
    room = room - taken - 6
  end
  line.pill:ClearAllPoints()
  line.pill:SetPoint("TOPLEFT", box, "TOPLEFT", Api.snap(box, start + at), -Api.snap(box, line.down + 3))
  line.name:SetWidth(math.max(1, room))
end

---@param box RaidNightGroupFrame
---@param group RaidNightGroupBox
---@param width number
local function fill(box, group, width)
  box.title:SetText(Widgets.caps("Group " .. group.number))
  box.count:SetText(#group.seats .. " of " .. SEATS)
  for index = 1, SEATS do
    local seat, line = group.seats[index], box.seats[index]
    line.role:SetShown(seat ~= nil and seat.role ~= nil)
    line.name:SetText(seat and Widgets.rich({ { text = seat.name, class = seat.class } }) or "")
    if seat and seat.role then
      line.role:SetTexture(Api.texturePath("role-" .. seat.role))
    end
    if seat then
      plaque(box, line, seat, width)
    else
      line.pill:Hide()
    end
  end
end

-- How high the boxes of one row are: as high as the fuller of them needs.
---@param groups RaidNightGroupBox[]
---@param first integer
---@return number
local function rowHeight(groups, first)
  local most = 0
  for index = first, math.min(#groups, first + COLUMNS - 1) do
    most = math.max(most, math.min(SEATS, #groups[index].seats))
  end
  return TITLE_HEIGHT + (most > 0 and (6 + most * SEAT_HEIGHT + 8) or 14)
end

-- Draws the groups `top` below the canvas's top: two boxes in a row, as many rows as it takes.
---@param block RaidNightBlock
---@param top number
---@param left number
---@param width number
---@return number
function Roster.draw(block, top, left, width)
  local groups = block.groups or {}
  local boxWidth = (width - (COLUMNS - 1) * GAP) / COLUMNS
  local down = 0
  for first = 1, #groups, COLUMNS do
    local height = rowHeight(groups, first)
    for index = first, math.min(#groups, first + COLUMNS - 1) do
      local box = boxes.take()
      local across = left + (index - first) * (boxWidth + GAP)
      Widgets.place(box, Canvas.content(), across, top + down, boxWidth, height)
      fill(box, groups[index], boxWidth)
    end
    down = down + height + GAP
  end
  return down + Style.GAP - GAP
end
