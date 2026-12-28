-- Sizes and colours of the window.
local _, ns = ...
---@alias RaidNightRGBA number[] red, green, blue, and alpha when not 1

---@class RaidNightWindowColors
---@field page RaidNightRGBA
---@field frame RaidNightRGBA
---@field rule RaidNightRGBA
---@field line RaidNightRGBA
---@field raised RaidNightRGBA
---@field hover RaidNightRGBA
---@field guide RaidNightRGBA
---@field well RaidNightRGBA
---@field ivory RaidNightRGBA
---@field muted RaidNightRGBA
---@field dim RaidNightRGBA
---@field brass RaidNightRGBA
---@field red RaidNightRGBA
---@field ink RaidNightRGBA

-- How one kind of button looks at rest, under the mouse and pressed. `edge` is its hairline, when it has one.
---@class RaidNightButtonLook
---@field fill RaidNightRGBA
---@field hover RaidNightRGBA
---@field down RaidNightRGBA
---@field text RaidNightRGBA
---@field edge RaidNightRGBA?

---@class UIWindowStyle
---@field WIDTH number
---@field INNER number the width of what is drawn between the paddings
---@field PAD number
---@field HEADER number the title, the tabs and the line under them
---@field MAX_HEIGHT number
---@field PANEL_HEIGHT number the box a text is pasted into or copied from
---@field BUTTON_HEIGHT number
---@field COLOR RaidNightWindowColors
---@field BUTTON table<RaidNightButtonStyle, RaidNightButtonLook>
---@field DISABLED_ALPHA number
local Style = ns.module("UI.Window.Style")

Style.WIDTH, Style.PAD = 520, 16
Style.INNER = Style.WIDTH - Style.PAD * 2
Style.HEADER = 64
Style.MAX_HEIGHT = 580
Style.PANEL_HEIGHT = 280
Style.BUTTON_HEIGHT = 22
Style.DISABLED_ALPHA = 0.4

-- warm charcoal, ivory and brass, as on the site
Style.COLOR = {
  page = { 0.086, 0.082, 0.074, 0.97 },
  frame = { 0, 0, 0, 0.85 }, -- the hairline around the window
  rule = { 1, 1, 1, 0.07 }, -- a quiet line between things
  line = { 0.83, 0.70, 0.42, 0.32 }, -- a brass hairline
  raised = { 1, 1, 1, 0.035 }, -- a group's box
  hover = { 1, 1, 1, 0.08 },
  guide = { 0.83, 0.70, 0.42, 0.07 }, -- behind the guide of test mode
  well = { 0, 0, 0, 0.4 }, -- behind the box a text is pasted into
  ivory = { 0.94, 0.90, 0.82 },
  muted = { 0.64, 0.62, 0.56 },
  dim = { 0.45, 0.43, 0.39 },
  brass = { 0.83, 0.70, 0.42 },
  red = { 0.90, 0.56, 0.48 },
  ink = { 0.10, 0.10, 0.09 }, -- text on an ivory or brass button
}

local COLOR = Style.COLOR
Style.BUTTON = {
  primary = {
    fill = { 0.94, 0.90, 0.82 },
    hover = { 1, 0.98, 0.93 },
    down = { 0.78, 0.74, 0.66 },
    text = COLOR.ink,
  },
  quiet = {
    fill = { 1, 1, 1, 0.045 },
    hover = { 1, 1, 1, 0.12 },
    down = { 0, 0, 0, 0.35 },
    text = COLOR.ivory,
    edge = { 0.83, 0.70, 0.42, 0.45 },
  },
  commit = {
    fill = { 0.83, 0.70, 0.42 },
    hover = { 0.93, 0.80, 0.52 },
    down = { 0.66, 0.55, 0.32 },
    text = COLOR.ink,
  },
  danger = {
    fill = { 0.90, 0.56, 0.48, 0.05 },
    hover = { 0.90, 0.56, 0.48, 0.18 },
    down = { 0, 0, 0, 0.35 },
    text = COLOR.red,
    edge = { 0.90, 0.56, 0.48, 0.55 },
  },
  ghost = {
    fill = { 1, 1, 1, 0 },
    hover = { 1, 1, 1, 0.1 },
    down = { 0, 0, 0, 0.3 },
    text = COLOR.muted,
  },
}
