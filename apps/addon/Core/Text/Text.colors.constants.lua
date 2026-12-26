local _, ns = ...
---@alias RaidNightColor "brass"|"ivory"|"white"|"muted"|"dim"|"green"|"red"

---@class CoreText
---@field COLORS table<RaidNightColor, string>
local Text = ns.module("Core.Text")

-- The site's colors: warm charcoal, ivory, brass.
Text.COLORS = {
  brass = "d4b36a",
  ivory = "efe6d2",
  white = "ffffff",
  muted = "a39d90",
  dim = "7d776b",
  green = "7fd1a8",
  red = "e58f7a",
}
