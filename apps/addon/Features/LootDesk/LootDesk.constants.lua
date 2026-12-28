-- LootDesk: the fixed numbers of the loot desk.
local _, ns = ...
---@class FeaturesLootDesk
---@field MAX_REROLLS integer
---@field MIN_QUALITY integer
---@field STEP_SECONDS integer
---@field GIVE_SECONDS integer
local Desk = ns.module("Features.LootDesk")

Desk.MAX_REROLLS = 2
Desk.MIN_QUALITY = 4

-- The pause before each automatic step.
Desk.STEP_SECONDS = 2

-- An item handed over has this long to leave the loot window. After that the game has refused it.
Desk.GIVE_SECONDS = 6
