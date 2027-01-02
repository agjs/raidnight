local _, ns = ...
---@alias RaidNightColor
---| "brass"|"ivory"|"spell"|"white"|"muted"|"dim"|"green"|"red"|"gold"|"bright"
---| "epic"|"rare"|"uncommon"|"legendary"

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
  gold = "ffd978", -- titles, and the text of a plaque
  bright = "f6eedb", -- the few words a line is about
  epic = "b867f2", -- the name of an epic item, and of an item of the plan, which is told without its quality
  rare = "4a9eff",
  spell = "71d5ff", -- an ability, as the game colours its links
  uncommon = "3fd65a",
  legendary = "ff9a3c",
}
