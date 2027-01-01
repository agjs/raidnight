-- The limits of a plan. Anything over them is refused or dropped when the plan is read.
local _, ns = ...
---@class FeaturesPlan
---@field VERSION integer
---@field MAX_PLAYERS integer
---@field MAX_BOSSES integer
---@field MAX_ITEMS integer
---@field MAX_GROUPS integer
---@field GROUP_SIZE integer
---@field MAX_RESERVES_EACH integer
local Plan = ns.module("Features.Plan")
---@class FeaturesPlanCheck
---@field ROLES table<RaidNightRole, true>
local Check = ns.module("Features.Plan.Check")

Plan.VERSION = 1
Plan.MAX_PLAYERS = 120
Plan.MAX_BOSSES = 40
Plan.MAX_ITEMS = 800
Plan.MAX_GROUPS = 8
Plan.GROUP_SIZE = 5
Plan.MAX_RESERVES_EACH = 5 -- how often one player may be named among the reservers of one item

Check.ROLES = { tank = true, healer = true, melee = true, ranged = true }
