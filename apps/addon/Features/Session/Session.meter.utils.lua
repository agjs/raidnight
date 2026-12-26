-- The game's damage meter totals, kept with the pull they belong to. Pure.
local _, ns = ...
---@class FeaturesSession
local Session = ns.module("Features.Session")

---@type RaidNightMeterKind[]
local KINDS = { "dmg", "heal", "taken" }

---@param name any
---@param amount any
---@return boolean
local function isAmount(name, amount)
  return type(name) == "string" and type(amount) == "number" and amount > 0
end

-- { [key] = whole amount } for the rows about people this session saw.
---@param session RaidNightSession
---@param rows RaidNightMeterRow[]
---@return table<string, integer>
local function totalsByKey(session, rows)
  local byKey = {}
  for i = 1, #rows do
    local name, amount = rows[i][1], rows[i][2]
    if isAmount(name, amount) then
      local key = Session.key(name)
      if session.people[key] then
        byKey[key] = math.floor(amount)
      end
    end
  end
  return byKey
end

-- Adds the game's meter totals to a finished pull.
--   totals: { dmg = { { name, amount }, ... }, heal = {...}, taken = {...} }
---@param session RaidNightSession
---@param pull RaidNightPull
---@param totals RaidNightMeterTotals
function Session.meter(session, pull, totals)
  for _, kind in ipairs(KINDS) do
    if totals[kind] then
      pull[kind] = totalsByKey(session, totals[kind])
    end
  end
end
