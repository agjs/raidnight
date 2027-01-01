-- Drawing: what the window asks of the game in the game's own words. A gradient, a font file, the addon's own
-- pictures, and where the mouse is. Each falls back to something plain when the client does not offer it.
local addonName, ns = ...
---@class ServicesApi
local Api = ns.module("Services.Api")
local call = Api.call

---@type string where the game finds the addon's pictures and fonts
local MEDIA = "Interface\\AddOns\\" .. tostring(addonName) .. "\\Media\\"

---@type table<string, boolean> whether the game took a font file of the addon, asked once per file
local fontTaken = {}

-- The path of one of the addon's own pictures (Media/Textures/<name>.tga).
---@param name string
---@return string
function Api.texturePath(name)
  return MEDIA .. "Textures\\" .. name .. ".tga"
end

-- Fills a texture with two colours, `top` to `bottom`. A client without gradients gets the colour between them.
-- Returns true when the gradient was drawn.
---@param texture table
---@param top number[] red, green, blue, and alpha when not 1
---@param bottom number[]
---@return boolean
function Api.gradient(texture, top, bottom)
  local make = CreateColor
  if texture.SetGradient and type(make) == "function" then
    texture:SetColorTexture(1, 1, 1, 1)
    local low = make(bottom[1], bottom[2], bottom[3], bottom[4] or 1)
    local high = make(top[1], top[2], top[3], top[4] or 1)
    if pcall(texture.SetGradient, texture, "VERTICAL", low, high) then
      return true
    end
  end
  local function mean(index)
    return ((top[index] or 1) + (bottom[index] or 1)) / 2
  end
  texture:SetColorTexture(mean(1), mean(2), mean(3), mean(4))
  return false
end

-- How many units of a frame one pixel of the screen is, or nil when the client does not tell.
---@param frame table
---@return number?
local function pixelOf(frame)
  local _, high
  if type(GetPhysicalScreenSize) == "function" then
    _, high = call(GetPhysicalScreenSize)
  end
  local scale = call(frame.GetEffectiveScale, frame) or 1
  if type(high) ~= "number" or high <= 0 or scale <= 0 then
    return nil
  end
  return 768 / high / scale -- the interface is 768 units high at scale 1, whatever the screen
end

-- How thick a line has to be to cover whole pixels of the screen, near one unit of the interface. The game rounds
-- every edge to a pixel: lines that are not whole pixels come out one pixel wide here and two there.
---@param frame table
---@return number
function Api.lineWidth(frame)
  local pixel = pixelOf(frame)
  return pixel and math.max(1, math.floor(1 / pixel + 0.5)) * pixel or 1
end

-- The place or size nearest to `value` that ends on a pixel of the screen. Between two pixels the game may round a
-- border and what it surrounds to the same one, and that side of the border is gone.
---@param frame table
---@param value number
---@return number
function Api.snap(frame, value)
  local pixel = pixelOf(frame)
  return pixel and math.floor(value / pixel + 0.5) * pixel or value
end

-- Where a window hangs on the screen: a quarter of a pixel past the pixel nearest to `value`. The game rounds every
-- edge once more, and on a screen with an odd number of pixels an edge on a whole one is halfway for it: then one
-- line is gone and the next is twice as thick. A quarter further, all edges of the window round the same way.
---@param frame table
---@param value number
---@return number
function Api.hang(frame, value)
  local pixel = pixelOf(frame)
  return pixel and Api.snap(frame, value) + pixel / 4 or value
end

-- Whether the game took a font file. Where SetFont itself says so, that is believed; an older client says nothing,
-- and there the text's font is read back: a file that is not there leaves the font the text had.
---@param fontString table
---@param file string
---@param size number
---@return boolean
local function takes(fontString, file, size)
  local ok, taken = pcall(fontString.SetFont, fontString, MEDIA .. "Fonts\\" .. file, size, "")
  if not ok or taken == false then
    return false
  elseif taken == true then
    return true
  end
  local now = fontString.GetFont and call(fontString.GetFont, fontString)
  return type(now) == "string" and now:lower():find(file:lower(), 1, true) ~= nil
end

-- Gives a text one of the addon's font files (Media/Fonts/<file>) at `size`. When the game does not take the
-- file, because it is not there, the text gets the game's standard font at that size. Returns true for the
-- addon's font.
---@param fontString table
---@param file string
---@param size number
---@return boolean
function Api.setFont(fontString, file, size)
  if fontTaken[file] ~= false then
    fontTaken[file] = takes(fontString, file, size)
    if fontTaken[file] then
      return true
    end
  end
  local standard = type(STANDARD_TEXT_FONT) == "string" and STANDARD_TEXT_FONT or "Fonts\\FRIZQT__.TTF"
  pcall(fontString.SetFont, fontString, standard, size, "")
  return false
end

-- The game's minimap, for the addon's button on its rim, or nil when there is none.
---@return table?
function Api.minimap()
  local minimap = Minimap
  if type(minimap) == "table" and minimap.GetCenter then
    return minimap
  end
  return nil
end

-- The direction of the mouse seen from the middle of a frame, in degrees: 0 is to the right, 90 is up.
---@param frame table
---@return number?
function Api.cursorAngle(frame)
  local centerX, centerY = call(frame.GetCenter, frame)
  local mouseX, mouseY = call(GetCursorPosition)
  local scale = call(frame.GetEffectiveScale, frame) or 1
  if not (centerX and centerY and mouseX and mouseY) or scale == 0 then
    return nil
  end
  return math.deg(math.atan2(mouseY / scale - centerY, mouseX / scale - centerX))
end

-- A tooltip of plain lines beside `owner`: the first is its title.
---@param owner table
---@param lines string[]
function Api.showLinesTooltip(owner, lines)
  ---@type table?
  local tooltip = GameTooltip
  if not (tooltip and tooltip.SetOwner and tooltip.SetText and #lines > 0) then
    return
  end
  if not pcall(tooltip.SetOwner, tooltip, owner, "ANCHOR_LEFT") then
    return
  end
  pcall(tooltip.SetText, tooltip, lines[1])
  for i = 2, #lines do
    Api.addTooltipLine(tooltip, lines[i])
  end
  pcall(tooltip.Show, tooltip)
end
