-- The totals of one fight of the game's meter. Pure.
local _, ns = ...
---@class FeaturesRecorder
local Recorder = ns.module("Features.Recorder")

-- `totalsOf(fight, kind)` gives the meter's rows. Returns { [kind] = rows }, and whether there were any.
---@param fight integer?
---@param totalsOf fun(fight: integer, kind: RaidNightMeterKind): RaidNightMeterRow[]?
---@return RaidNightMeterTotals totals
---@return boolean found
function Recorder.meterTotals(fight, totalsOf)
  local totals = {}
  local found = false
  if fight then
    for _, kind in ipairs(Recorder.METER_KINDS) do
      local rows = totalsOf(fight, kind)
      if rows and #rows > 0 then
        totals[kind] = rows
        found = true
      end
    end
  end
  return totals, found
end
