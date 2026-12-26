-- LootDesk: the fixed numbers of the loot desk.
local _, ns = ...
---@class FeaturesLootDesk
---@field MAX_REROLLS integer
---@field MIN_QUALITY integer
local Desk = ns.module("Features.LootDesk")

Desk.MAX_REROLLS = 2
Desk.MIN_QUALITY = 4
