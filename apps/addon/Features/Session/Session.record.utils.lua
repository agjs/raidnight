-- The session as a whole: a new one, and whether it is worth sending. Pure.
local _, ns = ...
---@class FeaturesSession
local Session = ns.module("Features.Session")

---@param raidId string?
---@param now number
---@return RaidNightSession
function Session.new(raidId, now)
  return {
    v = Session.VERSION,
    raid = raidId,
    start = now,
    last = now,
    people = {},
    order = {},
    pulls = {},
    checks = {},
    loot = {},
  }
end

-- True when the session holds anything worth sending to the site.
---@param session RaidNightSession
---@return boolean
function Session.hasContent(session)
  return #session.pulls > 0 or #session.loot > 0 or #session.checks > 0
end
