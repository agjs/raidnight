-- What a view hands the window: blocks. A view decides what is shown and in which order; the window decides how a
-- block is drawn. No frames, no sizes and no colours here, only what a thing is.
--
--   hero     the one thing a tab is about, large: a small label, the text, a quiet note at the right
--   section  a heading for what follows, with a quiet note and one button at its right
--   stats    a few counts side by side: a number over its label
--   line     one line of text made of parts (names are coloured by class), with a label, a value at the right
--            and one button
--   groups   the raid's groups as boxes of up to five names; a seat says where its player sits now when that is
--            another group
--   item     a dropped item: icon and name (the game's tooltip on hover), who it is for, how its roll stands, and
--            its buttons
--   action   a sentence at the left and its buttons at the right
--   option   one of a list of things to try: its button at the left, then what it does
--   empty    a tab with nothing to show yet: one sentence and at most two buttons, centred
--   gap      space between two groups of blocks

---@alias RaidNightBlockKind "hero"|"section"|"stats"|"line"|"groups"|"item"|"action"|"option"|"empty"|"gap"
---@alias RaidNightTone "ivory"|"muted"|"dim"|"brass"|"red"
---@alias RaidNightButtonStyle "primary"|"quiet"|"commit"|"danger"|"ghost"

-- A piece of a line. With `class`, the window gives it the game's colour for that class.
---@class RaidNightPart
---@field text string
---@field class string?
---@field tone RaidNightTone?

-- `style`: primary is the one main action of a view, commit cannot be taken back (handing out loot), danger ends
-- something, ghost is a link in the guide. Without one a button is quiet.
---@class RaidNightButton
---@field text string
---@field action RaidNightAction? what a click asks for; the window's own buttons (the text box's) have none
---@field style RaidNightButtonStyle?
---@field disabled boolean? there, but not to be pressed right now
---@field marked boolean? the tour asks the player to press this one

---@class RaidNightStat
---@field label string
---@field value string

---@class RaidNightSeat
---@field name string
---@field class string?
---@field from integer? the group the player sits in now, when it is not this one

---@class RaidNightGroupBox
---@field number integer
---@field seats RaidNightSeat[]

---@class RaidNightBlock
---@field kind RaidNightBlockKind
---@field label string? hero, line
---@field text string? hero, section, action, option, empty
---@field note string? hero, section
---@field button RaidNightButton? section, line, option
---@field buttons RaidNightButton[]? item, action, empty
---@field items RaidNightStat[]? stats
---@field parts RaidNightPart[]? line
---@field right RaidNightPart? line
---@field groups RaidNightGroupBox[]? groups
---@field id integer? item
---@field link string? item
---@field name string? item
---@field claim RaidNightPart[]? item: who it is for
---@field state RaidNightPart[]? item: how its roll stands

-- The strip that guides a player through test mode.
---@class RaidNightGuide
---@field tag string
---@field note string
---@field text string
---@field primary RaidNightButton?
---@field links RaidNightButton[]
