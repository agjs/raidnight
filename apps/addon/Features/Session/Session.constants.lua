-- The limits of a session, and the ways an item can reach a person:
--   "reserve" (won among the players who reserved it), "roll" (open roll), "held" (it was held for them),
--   "given" (the leader gave it), "looted" (the game said they got it and the addon knows no more)
local _, ns = ...
---@class FeaturesSession
---@field VERSION integer
---@field MAX_PEOPLE integer
---@field MAX_PULLS integer
---@field MAX_CHECKS integer
---@field MAX_LOOT integer
---@field HOW table<RaidNightHow, true>
local Session = ns.module("Features.Session")

Session.VERSION = 1
Session.MAX_PEOPLE = 200
Session.MAX_PULLS = 150
Session.MAX_CHECKS = 60
Session.MAX_LOOT = 400

Session.HOW = { reserve = true, roll = true, held = true, given = true, looted = true }
