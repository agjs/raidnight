-- Meter: choosing which of the fights the game's damage meter holds belongs to a boss pull. Pure.
--
-- The meter lists its fights oldest first. The newest one is usually the boss, but trash pulled right after a
-- kill, or a fight restarted by a battle resurrection, can sit on top of it. A fight is taken only when its name
-- is the boss's, or its length is the pull's; when neither fits, no numbers are better than the wrong ones. Of
-- several fights with the boss's name (a wipe and the kill after it), the one of the pull's length is the pull's.
local _, ns = ...
---@class FeaturesMeter
local Meter = ns.module("Features.Meter")
---@type CoreText
local Text = ns.module("Core.Text")

-- How far a fight's length may be from the pull's: a quarter, and never less than ten seconds.
---@param seconds number
---@param pullSeconds number
---@return boolean
local function closeEnough(seconds, pullSeconds)
  local slack = math.max(10, pullSeconds * 0.25)
  return math.abs(seconds - pullSeconds) <= slack
end

-- The newest fight that `fits`, looking at the newest few only: older fights are earlier pulls.
---@param sessions RaidNightFight[]
---@param fits fun(fight: RaidNightFight): boolean
---@return RaidNightFight?
local function newest(sessions, fits)
  for i = #sessions, math.max(1, #sessions - 3), -1 do
    if fits(sessions[i]) then
      return sessions[i]
    end
  end
  return nil
end

-- Meter.pick({ { id, name, seconds }, ... }, "Chillhowl", 300) -> the fight's id, or nil.
---@param sessions RaidNightFight[]
---@param encounterName string?
---@param pullSeconds number
---@return integer?
function Meter.pick(sessions, encounterName, pullSeconds)
  local wanted = Text.fold(encounterName or "")
  local function named(fight)
    return type(fight.name) == "string" and wanted ~= "" and Text.fold(fight.name) == wanted
  end
  local function asLong(fight)
    return type(fight.seconds) == "number" and closeEnough(fight.seconds, pullSeconds)
  end
  local found = newest(sessions, function(fight)
    return named(fight) and asLong(fight)
  end) or newest(sessions, named) or newest(sessions, asLong)
  if found then
    return found.id
  end
  return nil
end
