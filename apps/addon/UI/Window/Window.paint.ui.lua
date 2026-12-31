-- Painting with what the game can draw: filled rectangles one inside the other (a rim is the rectangle behind a
-- smaller one), two-colour gradients, and the addon's own pictures.
local _, ns = ...
---@class UIWindowPaint
local Paint = ns.module("UI.Window.Paint")
---@type ServicesApi
local Api = ns.module("Services.Api")

-- Stretches a region over its parent, `inset` inside every edge (outside when negative).
---@param region ForeverTexture
---@param parent RaidNightRegionParent
---@param inset number
function Paint.inset(region, parent, inset)
  region:SetPoint("TOPLEFT", parent, "TOPLEFT", inset, -inset)
  region:SetPoint("BOTTOMRIGHT", parent, "BOTTOMRIGHT", -inset, inset)
end

-- A filled rectangle over the parent. `level` orders the rectangles of one layer: the higher one is on top.
---@param parent RaidNightRegionParent
---@param layer string
---@param level integer
---@param color RaidNightRGBA
---@param inset number?
---@return ForeverTexture
function Paint.rect(parent, layer, level, color, inset)
  local texture = parent:CreateTexture(nil, layer, nil, level)
  texture:SetColorTexture(color[1], color[2], color[3], color[4] or 1)
  Paint.inset(texture, parent, inset or 0)
  return texture
end

-- A rectangle filled from one colour at its top to another at its bottom.
---@param parent RaidNightRegionParent
---@param layer string
---@param level integer
---@param colors RaidNightRGBA[] top, bottom
---@param inset number?
---@return ForeverTexture
function Paint.fade(parent, layer, level, colors, inset)
  local texture = parent:CreateTexture(nil, layer, nil, level)
  Api.gradient(texture, colors[1], colors[2])
  Paint.inset(texture, parent, inset or 0)
  return texture
end

-- The two halves of a glossy fill: the upper one lighter, with a hard step in the middle.
---@param parent RaidNightRegionParent
---@param layer string
---@param level integer
---@param inset number
---@return ForeverTexture[] halves upper, lower
function Paint.halves(parent, layer, level, inset)
  local upper = parent:CreateTexture(nil, layer, nil, level)
  upper:SetPoint("TOPLEFT", parent, "TOPLEFT", inset, -inset)
  upper:SetPoint("BOTTOMRIGHT", parent, "RIGHT", -inset, 0)
  local lower = parent:CreateTexture(nil, layer, nil, level)
  lower:SetPoint("TOPLEFT", parent, "LEFT", inset, 0)
  lower:SetPoint("BOTTOMRIGHT", parent, "BOTTOMRIGHT", -inset, inset)
  return { upper, lower }
end

-- Fills halves with four colours, from the top down.
---@param halves ForeverTexture[]
---@param colors RaidNightRGBA[]
function Paint.gloss(halves, colors)
  Api.gradient(halves[1], colors[1], colors[2])
  Api.gradient(halves[2], colors[3], colors[4])
end

-- One of the addon's own pictures (Media/Textures/<name>.tga), `size` wide and high. The white ones take a colour.
---@param parent RaidNightRegionParent
---@param layer string
---@param name string
---@param size number
---@param color RaidNightRGBA?
---@return ForeverTexture
function Paint.picture(parent, layer, name, size, color)
  local texture = parent:CreateTexture(nil, layer)
  texture:SetTexture(Api.texturePath(name))
  texture:SetSize(size, size)
  if color then
    Paint.tint(texture, color)
  end
  return texture
end

---@param texture ForeverTexture
---@param color RaidNightRGBA
function Paint.tint(texture, color)
  texture:SetVertexColor(color[1], color[2], color[3], color[4] or 1)
end

---@param texture ForeverTexture
---@param color RaidNightRGBA
function Paint.fill(texture, color)
  texture:SetColorTexture(color[1], color[2], color[3], color[4] or 1)
end
