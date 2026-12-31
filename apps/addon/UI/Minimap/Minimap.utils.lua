-- Where the minimap button sits, and what its tooltip says. Pure.
local _, ns = ...
---@class UIMinimap
local Minimap = ns.module("UI.Minimap")

-- The button's middle seen from the minimap's: `angle` in degrees (0 is to the right, 90 is up) on a circle
-- `radius` wide.
---@param angle number
---@param radius number
---@return number across
---@return number up
function Minimap.offset(angle, radius)
  local turn = math.rad(angle)
  return math.cos(turn) * radius, math.sin(turn) * radius
end

-- The lines of the tooltip: the addon's name, the plan and its next boss, then what a click does.
---@param status string
---@return string[]
function Minimap.lines(status)
  local lines = { "Raid Night", status }
  for i = 1, #Minimap.HELP do
    lines[#lines + 1] = Minimap.HELP[i]
  end
  return lines
end
