-- The numbers and fixed words of sharing the plan.
local _, ns = ...
---@class FeaturesSync
---@field PREFIX string
---@field ASK string
---@field MIN_SECONDS_BETWEEN_SHARES integer
---@field SHARE_SOON_SECONDS integer
---@field RETRY_SECONDS integer
---@field MAX_RETRIES integer
---@field ASK_ONCE_PER_SECONDS integer
---@field ASK_AFTER_JOINING_SECONDS integer
---@field ASK_AGAIN_AFTER_SECONDS integer
local Sync = ns.module("Features.Sync")

Sync.PREFIX = "RaidNight"
Sync.ASK = "Q"
Sync.MIN_SECONDS_BETWEEN_SHARES = 45
-- A share that was asked for waits at least this long, so requests arriving together are answered once.
Sync.SHARE_SOON_SECONDS = 5
Sync.RETRY_SECONDS = 3
Sync.MAX_RETRIES = 5
Sync.ASK_ONCE_PER_SECONDS = 60
Sync.ASK_AFTER_JOINING_SECONDS = 6
Sync.ASK_AGAIN_AFTER_SECONDS = 20
