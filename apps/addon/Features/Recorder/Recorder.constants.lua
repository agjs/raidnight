-- The numbers of recording a raid night.
local _, ns = ...
---@class FeaturesRecorder
---@field STALE_SECONDS integer
---@field LOOT_WINDOW_SECONDS integer
---@field MIN_QUALITY integer
---@field METER_DELAY integer
---@field METER_RETRY integer
---@field METER_KINDS RaidNightMeterKind[]
local Recorder = ns.module("Features.Recorder")

-- A session untouched for this long belongs to an earlier night.
Recorder.STALE_SECONDS = 6 * 60 * 60
-- Loot counts towards a boss for this long after it dies.
Recorder.LOOT_WINDOW_SECONDS = 15 * 60
-- Epic and better is recorded even when nobody reserved it.
Recorder.MIN_QUALITY = 4
-- The meter needs a moment after a fight before its totals are final.
Recorder.METER_DELAY = 4
Recorder.METER_RETRY = 10
-- What the meter is read for.
Recorder.METER_KINDS = { "dmg", "heal", "taken" }
