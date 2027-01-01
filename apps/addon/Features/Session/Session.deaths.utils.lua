-- How often each person died during a boss pull. Pure.
--
-- pull.died is { [key] = count } when the deaths of the pull are known, an empty table when nobody died, and nil
-- when they are not known. It never comes from who was dead when the fight ended (pull.dead).
local _, ns = ...
---@class FeaturesSession
local Session = ns.module("Features.Session")

-- One death event during an open pull: `name` died, or with `known` false the game would not say who. A pull that
-- does not count death events is left alone.
---@param pull RaidNightPull
---@param name string?
---@param known boolean
function Session.death(pull, name, known)
  if type(pull.died) ~= "table" then
    return
  end
  if not known then
    pull.diedUnsure = true
  elseif name then
    local key = Session.key(name)
    pull.died[key] = (pull.died[key] or 0) + 1
  end
end

-- The count of an open pull can no longer be trusted: a death may have been missed.
---@param pull RaidNightPull
function Session.deathsUnsure(pull)
  pull.diedUnsure = true
end

-- A pull ends: a count that missed a death is no count.
---@param pull RaidNightPull
function Session.settleDeaths(pull)
  if pull.diedUnsure then
    pull.died = nil
  end
  pull.diedUnsure = nil
end

-- The deaths the game's meter lists for a finished pull, in place of any count from events.
--   rows: { { name, count }, ... }; a name may be there more than once
-- Only people this session saw are kept, so a pet or an enemy the meter lists is no death of the raid.
---@param session RaidNightSession
---@param pull RaidNightPull
---@param rows RaidNightMeterRow[]
function Session.meterDeaths(session, pull, rows)
  local died = {}
  for i = 1, #rows do
    local name, count = rows[i][1], rows[i][2]
    if type(name) == "string" and type(count) == "number" and count >= 1 then
      local key = Session.key(name)
      if session.people[key] then
        died[key] = (died[key] or 0) + math.floor(count)
      end
    end
  end
  pull.died = died
end

-- Every death of the finished pulls that counted them, and how many pulls those were.
---@param session RaidNightSession
---@return integer deaths
---@return integer pulls
function Session.deaths(session)
  local deaths, pulls = 0, 0
  for i = 1, #session.pulls do
    local pull = session.pulls[i]
    if pull.d and type(pull.died) == "table" then
      pulls = pulls + 1
      for _, count in pairs(pull.died) do
        deaths = deaths + count
      end
    end
  end
  return deaths, pulls
end
