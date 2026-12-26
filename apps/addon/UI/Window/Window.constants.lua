-- Sizes and colours of the window.
local _, ns = ...
---@alias RaidNightRGBA number[] red, green, blue, and alpha when not 1

---@class RaidNightWindowColors
---@field page RaidNightRGBA
---@field edge RaidNightRGBA
---@field ivory RaidNightRGBA
---@field muted RaidNightRGBA
---@field brass RaidNightRGBA
---@field ink RaidNightRGBA
---@field button RaidNightRGBA
---@field well RaidNightRGBA

---@class UIWindowStyle
---@field WIDTH number
---@field HEIGHT number
---@field PAD number
---@field ROW table<RaidNightRowKind, number>
---@field COLOR RaidNightWindowColors
local Style = ns.module("UI.Window.Style")

Style.WIDTH, Style.HEIGHT = 380, 500
Style.PAD = 16
Style.ROW = { heading = 26, line = 20, note = 18, action = 26, gap = 10 }
-- warm charcoal, ivory and brass, as on the site
Style.COLOR = {
  page = { 0.10, 0.10, 0.09, 0.96 },
  edge = { 0.83, 0.70, 0.42, 0.35 },
  ivory = { 0.94, 0.90, 0.82 },
  muted = { 0.64, 0.62, 0.56 },
  brass = { 0.83, 0.70, 0.42 },
  ink = { 0.10, 0.10, 0.09 }, -- text on an ivory button
  button = { 0.94, 0.90, 0.82, 0.92 },
  well = { 0, 0, 0, 0.35 }, -- behind the box a text is pasted into
}
