-- The small pieces every part of the window is drawn with.
local _, ns = ...
---@class RaidNightLabelButton: ForeverButton
---@field label ForeverFontString
---@class UIWindowWidgets
local Widgets = ns.module("UI.Window.Widgets")

---@param parent ForeverFrame|ForeverButton|ForeverScrollFrame
---@param layer string
---@param color RaidNightRGBA
---@return ForeverTexture
function Widgets.texture(parent, layer, color)
  local texture = parent:CreateTexture(nil, layer)
  texture:SetColorTexture(color[1], color[2], color[3], color[4] or 1)
  return texture
end

---@param parent ForeverFrame|ForeverButton
---@param font string
---@return ForeverFontString
function Widgets.fontString(parent, font)
  return parent:CreateFontString(nil, "OVERLAY", font)
end

---@param fontString ForeverFontString
---@param color RaidNightRGBA
function Widgets.textColor(fontString, color)
  fontString:SetTextColor(color[1], color[2], color[3])
end

-- Lets the mouse wheel move a scroll frame, without going past either end.
---@param scroll ForeverScrollFrame
function Widgets.wheelScroll(scroll)
  scroll:EnableMouseWheel(true)
  scroll:SetScript("OnMouseWheel", function(self, delta)
    local max = self:GetVerticalScrollRange() or 0
    local to = (self:GetVerticalScroll() or 0) - delta * 40
    self:SetVerticalScroll(math.max(0, math.min(max, to)))
  end)
end
