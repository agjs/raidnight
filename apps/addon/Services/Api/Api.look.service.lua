-- How things of the game look: a class's colour, an item's icon, and the game's own tooltip for an item.
local _, ns = ...
---@class ServicesApi
local Api = ns.module("Services.Api")
local call, plain = Api.call, Api.plain

-- An icon in a text: 20 high and wide, of 64 pixels, without the frame that is painted around it.
local ICON_SHAPE = ":20:20:0:0:64:64:5:59:5:59|t "

-- The game's colour for a class ("WARRIOR"): red, green, blue from 0 to 1, or nil when the game has none.
---@param classToken string?
---@return number? red
---@return number? green
---@return number? blue
function Api.classColor(classToken)
  if type(classToken) ~= "string" then
    return nil
  end
  local colors = C_ClassColor
  local color = colors and colors.GetClassColor and call(colors.GetClassColor, classToken)
  if type(color) ~= "table" and type(RAID_CLASS_COLORS) == "table" then
    color = RAID_CLASS_COLORS[classToken]
  end
  if type(color) ~= "table" then
    return nil
  end
  local red, green, blue = plain(color.r), plain(color.g), plain(color.b)
  if type(red) == "number" and type(green) == "number" and type(blue) == "number" then
    return red, green, blue
  end
  return nil
end

-- The icon of an item, as the game's texture id, or nil when the game does not know the item.
---@param itemId integer
---@return integer|string|nil
function Api.itemIcon(itemId)
  local item = C_Item
  local icon = item and item.GetItemIconByID and plain(call(item.GetItemIconByID, itemId))
  if icon and icon ~= 0 and icon ~= "" then
    return icon
  end
  return nil
end

---@param link string
---@return boolean
local function gameKnows(link)
  local item = C_Item
  if not (item and item.GetItemInfoInstant) then
    return true
  end
  return call(item.GetItemInfoInstant, link) ~= nil
end

-- The game's tooltip, empty and beside `owner`, or nil when this client's lacks what is needed.
---@param owner table
---@return table?
local function openTooltip(owner)
  ---@type table? the export lists few of the tooltip's methods, so each one used is checked first
  local tooltip = GameTooltip
  if not (tooltip and tooltip.SetOwner and tooltip.SetHyperlink and tooltip.SetText) then
    return nil
  end
  return pcall(tooltip.SetOwner, tooltip, owner, "ANCHOR_RIGHT") and tooltip or nil
end

-- Shows the game's tooltip for an item beside `owner`. An item the game does not know (a pretend one of test mode)
-- gets its name alone. Returns true when a tooltip is shown.
---@param owner table the frame the tooltip belongs to
---@param link string
---@param name string
---@return boolean
function Api.showItemTooltip(owner, link, name)
  local tooltip = openTooltip(owner)
  if not tooltip then
    return false
  end
  local ok
  if gameKnows(link) then
    ok = pcall(tooltip.SetHyperlink, tooltip, link)
  else
    ok = pcall(tooltip.SetText, tooltip, name)
  end
  if ok then
    pcall(tooltip.Show, tooltip)
  end
  return ok
end

-- Puts a spell's icon before the name in the game's tooltip, which shows none for a spell. Without an icon, or in a
-- client that names the line otherwise, the tooltip stays as the game made it.
---@param id integer
---@param name string what the line says when the addon may not read it
local function addSpellIcon(id, name)
  local icon = C_Spell and plain(call(C_Spell.GetSpellTexture, id))
  ---@type table?
  local title = GameTooltipTextLeft1
  if icon and title then
    local text = plain(call(title.GetText, title)) or name
    pcall(title.SetText, title, "|T" .. icon .. ICON_SHAPE .. text)
  end
end

-- Shows the game's tooltip for a spell beside `owner`, with its icon, and with `note` under it. A spell the
-- client does not know gets its name alone. Returns true when a tooltip is shown.
---@param owner table the frame the tooltip belongs to
---@param id integer
---@param name string
---@param note string?
---@return boolean
function Api.showSpellTooltip(owner, id, name, note)
  local tooltip = openTooltip(owner)
  if not tooltip then
    return false
  end
  local unknown = C_Spell and call(C_Spell.DoesSpellExist, id) == false
  if unknown or not pcall(tooltip.SetHyperlink, tooltip, "spell:" .. id) then
    pcall(tooltip.SetText, tooltip, name)
  end
  addSpellIcon(id, name)
  if note and tooltip.AddLine then
    pcall(tooltip.AddLine, tooltip, note, 1, 0.82, 0, true)
  end
  return (pcall(tooltip.Show, tooltip))
end

function Api.hideTooltip()
  ---@type table?
  local tooltip = GameTooltip
  if tooltip and tooltip.Hide then
    pcall(tooltip.Hide, tooltip)
  end
end
