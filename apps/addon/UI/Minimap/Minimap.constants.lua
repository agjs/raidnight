-- The button on the minimap's rim: its size, and what its tooltip says it does.
local _, ns = ...
---@class UIMinimap
---@field SIZE number
---@field OUT number how far outside the minimap's rim the button's middle sits
---@field HELP string[]
local Minimap = ns.module("UI.Minimap")

Minimap.SIZE = 30
Minimap.OUT = 6

Minimap.HELP = {
  "Click: open or close the window",
  "Right-click: go straight to Loot",
  "Drag: move the button",
}
