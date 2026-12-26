-- Ready checks: who had a flask and food. Pure.
local _, ns = ...
---@class FeaturesSession
local Session = ns.module("Features.Session")
---@type FeaturesSessionPeople
local People = ns.module("Features.Session.People")

---@param session RaidNightSession
---@param rows RaidNightPrepRow[]
---@param now number
---@return RaidNightCheckRow[]
local function checkRows(session, rows, now)
  local out = {}
  for i = 1, #rows do
    local row = rows[i]
    local key = row.name and People.touch(session, row.name, row.class, now)
    if key then
      out[#out + 1] = { key, flask = row.flask == true, food = row.food == true }
    end
  end
  return out
end

--   rows: { { name, class, flask = bool, food = bool }, ... }
---@param session RaidNightSession
---@param rows RaidNightPrepRow[]
---@param now number
---@return RaidNightCheck?
function Session.check(session, rows, now)
  if #session.checks >= Session.MAX_CHECKS then
    return nil
  end
  session.last = math.max(session.last, now)
  local check = { t = now, rows = checkRows(session, rows, now) }
  session.checks[#session.checks + 1] = check
  return check
end
