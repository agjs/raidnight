-- Sizes, colours, fonts and button looks of the window: dark metal with brass lines, as the approved design.
local _, ns = ...
---@alias RaidNightRGBA number[] red, green, blue, and alpha when not 1
---@alias RaidNightTextStyle
---| "title"
---| "heading"
---| "big"
---| "tab"
---| "body"
---| "strong"
---| "sub"
---| "button"
---| "small"
---| "buttonSmall"
---| "cap"
---| "pill"

---@class RaidNightWindowColors
---@field black RaidNightRGBA
---@field page RaidNightRGBA
---@field frame RaidNightRGBA
---@field rule RaidNightRGBA
---@field line RaidNightRGBA
---@field raised RaidNightRGBA
---@field hover RaidNightRGBA
---@field pressed RaidNightRGBA
---@field guide RaidNightRGBA
---@field well RaidNightRGBA
---@field ivory RaidNightRGBA
---@field bright RaidNightRGBA
---@field muted RaidNightRGBA
---@field dim RaidNightRGBA
---@field brass RaidNightRGBA
---@field gold RaidNightRGBA
---@field red RaidNightRGBA
---@field green RaidNightRGBA
---@field ink RaidNightRGBA

-- How one kind of button looks: its fill from top to bottom in four colours (two for each half, which gives the
-- gloss), the line inside its black rim, and its text. Without a fill it is words alone.
---@class RaidNightButtonLook
---@field fill RaidNightRGBA[]?
---@field edge RaidNightRGBA?
---@field text RaidNightRGBA
---@field rimless boolean? without the black rim: it stands in the tray of a switch

-- A text style: which of the font's weights, and how high.
---@class RaidNightTextLook
---@field [1] "medium"|"bold"|"extra"
---@field [2] number

---@class UIWindowStyle
---@field WIDTH number
---@field INNER number the width of what is drawn between the paddings
---@field PAD number
---@field TITLE number the band with the title
---@field TABS number the band with the tabs
---@field HEADER number where a view starts below the window's top
---@field MAX_HEIGHT number
---@field PANEL_HEIGHT number the box a text is pasted into or copied from
---@field BUTTON_HEIGHT number
---@field SMALL_BUTTON number a button at the end of a list's line
---@field GAP number between two things of a view
---@field COLOR RaidNightWindowColors
---@field RINGS { [1]: number, [2]: RaidNightRGBA }[] the metal frame, from the outside in: how far out, and the colour
---@field BODY RaidNightRGBA[] the window's ground, top and bottom
---@field TITLE_BAND RaidNightRGBA[]
---@field TAB_BAND RaidNightRGBA[]
---@field PANEL RaidNightRGBA[]
---@field FONT table<string, string> the font files, by weight
---@field TEXT table<RaidNightTextStyle, RaidNightTextLook>
---@field BUTTON table<RaidNightButtonStyle, RaidNightButtonLook>
---@field TRAY { edge: RaidNightRGBA, fill: RaidNightRGBA }
---@field DISABLED_ALPHA number
local Style = ns.module("UI.Window.Style")

Style.WIDTH, Style.PAD = 560, 20
Style.INNER = Style.WIDTH - Style.PAD * 2
Style.TITLE, Style.TABS = 61, 45
Style.HEADER = Style.TITLE + Style.TABS + 18
Style.MAX_HEIGHT = 700
Style.PANEL_HEIGHT = 280
Style.BUTTON_HEIGHT, Style.SMALL_BUTTON = 27, 23
Style.GAP = 14
Style.DISABLED_ALPHA = 0.45

-- The one place that names the font files (Media/Fonts/). While a file is not there, the game's standard font is
-- used in its place (Api.setFont).
Style.FONT = { medium = "Manrope-Medium.ttf", bold = "Manrope-Bold.ttf", extra = "Manrope-ExtraBold.ttf" }

Style.TEXT = {
  title = { "extra", 20 },
  heading = { "extra", 16 },
  big = { "bold", 14 },
  tab = { "bold", 13 },
  body = { "medium", 13 },
  strong = { "bold", 13 },
  sub = { "medium", 12 },
  button = { "extra", 12 },
  small = { "medium", 11 },
  buttonSmall = { "extra", 11 },
  cap = { "extra", 10 },
  pill = { "extra", 10 },
}

Style.COLOR = {
  black = { 0, 0, 0 },
  page = { 0.114, 0.102, 0.090 },
  frame = { 0, 0, 0 },
  rule = { 1, 1, 1, 0.07 }, -- a quiet line between things
  line = { 0.49, 0.408, 0.22 }, -- a brass hairline
  raised = { 0, 0, 0, 0.28 }, -- the band a box's heading stands on
  hover = { 1, 1, 1, 0.07 },
  pressed = { 0, 0, 0, 0.28 },
  guide = { 0.094, 0.082, 0.063 }, -- behind the guide of test mode
  well = { 0.043, 0.039, 0.035 }, -- behind the box a text is pasted into, and an empty bar
  ivory = { 0.941, 0.902, 0.82 },
  bright = { 0.965, 0.933, 0.859 },
  muted = { 0.639, 0.62, 0.561 },
  dim = { 0.561, 0.541, 0.486 },
  brass = { 0.831, 0.702, 0.42 },
  gold = { 1, 0.851, 0.471 },
  red = { 0.898, 0.561, 0.478 },
  green = { 0.749, 0.902, 0.682 },
  ink = { 0.114, 0.082, 0.02 }, -- text on a gold plaque
}

Style.RINGS = {
  { 7, { 0, 0, 0 } },
  { 6, { 0.341, 0.278, 0.165 } },
  { 4, { 0.878, 0.776, 0.518 } },
  { 3, { 0.49, 0.408, 0.22 } },
  { 1, { 0, 0, 0 } },
}
Style.BODY = { { 0.141, 0.129, 0.11 }, { 0.086, 0.078, 0.071 } }
Style.TITLE_BAND = { { 0.2, 0.161, 0.102 }, { 0.114, 0.094, 0.071 } }
Style.TAB_BAND = { { 0.09, 0.078, 0.067 }, { 0.106, 0.094, 0.078 } }
Style.PANEL = { { 0.082, 0.075, 0.066 }, { 0.094, 0.086, 0.076 } }

-- What the parts of a switch stand in: one line around all of them, and a dark ground.
Style.TRAY = { edge = { 0.333, 0.306, 0.259 }, fill = { 0.055, 0.051, 0.047 } }

local COLOR = Style.COLOR
---@type RaidNightButtonLook dark gold with a brass line: the one thing to press
local GOLD = {
  fill = { { 0.478, 0.38, 0.157 }, { 0.29, 0.227, 0.086 }, { 0.18, 0.137, 0.047 }, { 0.141, 0.106, 0.035 } },
  edge = { 0.851, 0.741, 0.478 },
  text = { 1, 0.906, 0.651 },
}
---@type RaidNightButtonLook steel: everything else
local STEEL = {
  fill = { { 0.271, 0.251, 0.227 }, { 0.169, 0.153, 0.133 }, { 0.11, 0.098, 0.086 }, { 0.09, 0.082, 0.071 } },
  edge = { 0.42, 0.388, 0.333 },
  text = { 0.867, 0.835, 0.769 },
}

-- Two looks only: `primary` and `commit` are gold, `quiet` and `danger` are steel. `ghost` is a link of the guide,
-- `on` and `off` are the parts of a switch: the one in use is filled, the others are words in the switch's tray.
-- `close` is the window's own.
Style.BUTTON = {
  primary = GOLD,
  commit = GOLD,
  quiet = STEEL,
  danger = STEEL,
  ghost = { text = COLOR.muted },
  on = {
    fill = { { 0.42, 0.333, 0.145 }, { 0.349, 0.275, 0.118 }, { 0.349, 0.275, 0.118 }, { 0.278, 0.216, 0.09 } },
    text = { 1, 0.906, 0.651 },
    rimless = true,
  },
  off = { text = COLOR.muted },
  close = {
    fill = { { 0.612, 0.196, 0.133 }, { 0.361, 0.094, 0.059 }, { 0.247, 0.059, 0.035 }, { 0.2, 0.047, 0.027 } },
    edge = { 0.851, 0.741, 0.478 },
    text = { 1, 0.882, 0.627 },
  },
}
