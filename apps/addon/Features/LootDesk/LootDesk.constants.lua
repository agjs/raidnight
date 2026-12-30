-- LootDesk: the fixed numbers of the loot desk.
local _, ns = ...
---@class FeaturesLootDesk
---@field MAX_REROLLS integer
---@field MIN_QUALITY integer
---@field STEP_SECONDS integer
---@field GIVE_SECONDS integer
---@field BOSS_LOOT_SECONDS integer
---@field KEEP_SECONDS integer
local Desk = ns.module("Features.LootDesk")

Desk.MAX_REROLLS = 2
Desk.MIN_QUALITY = 4

-- The pause before each automatic step.
Desk.STEP_SECONDS = 2

-- An item handed over has this long to leave the loot window. After that the game has refused it.
Desk.GIVE_SECONDS = 6

-- Loot opened this long after a boss of the plan died is that boss's. Only there does a roll for an item the plan
-- says nothing about start by itself; a chest or a trash mob waits for the click.
Desk.BOSS_LOOT_SECONDS = 5 * 60

-- Saved drops and rolls older than this are from another raid night, and are dropped when the game starts.
Desk.KEEP_SECONDS = 6 * 60 * 60
