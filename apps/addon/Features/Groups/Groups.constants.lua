-- Groups: the fixed numbers of sorting a raid into groups.
local _, ns = ...
---@class FeaturesGroups
---@field SIZE integer
---@field MAX_ROUNDS integer
---@field SETTLE_SECONDS number
---@field GIVE_UP_SECONDS number
local Groups = ns.module("Features.Groups")

Groups.SIZE = 5
Groups.MAX_ROUNDS = 12
Groups.SETTLE_SECONDS = 0.4 -- after the game reports new groups, wait this long for the rest of the round
Groups.GIVE_UP_SECONDS = 4 -- a round the game never answers ends the run
