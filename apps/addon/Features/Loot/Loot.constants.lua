-- Loot: the fixed numbers and tables of item links and rolls.
local _, ns = ...
---@class FeaturesLoot
---@field ROLL_SECONDS integer
---@field MAX_NAMES_IN_CHAT integer
---@field MAX_REFUSED integer
local Loot = ns.module("Features.Loot")
---@class FeaturesLootConstants
---@field QUALITY_BY_COLOR table<string, integer>
local Constants = ns.module("Features.Loot.constants")

Loot.ROLL_SECONDS = 20

-- More names than this would push the instruction to roll off the end of the chat message.
Loot.MAX_NAMES_IN_CHAT = 6

-- So many rolls that did not count are remembered for one roll.
Loot.MAX_REFUSED = 10

-- The quality an item link shows by its color.
Constants.QUALITY_BY_COLOR = { ["9d9d9d"] = 0, ffffff = 1, ["1eff00"] = 2, ["0070dd"] = 3, a335ee = 4, ff8000 = 5 }
