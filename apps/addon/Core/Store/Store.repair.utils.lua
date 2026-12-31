-- Checking what comes back from disk: a saved file can be edited by hand, cut short by a crash, or written by
-- a newer version. Pure.
local _, ns = ...
---@class CoreStore
local Store = ns.module("Core.Store")

---@return RaidNightSaved
function Store.fresh()
  return {
    schema = Store.SCHEMA,
    settings = {},
    plan = nil,
    planFrom = nil,
    sessions = {},
    desk = { drops = {}, results = {}, byHand = {} },
    skips = { names = {} },
  }
end

---@param value any
---@param shape RaidNightShape
---@return boolean
local function fits(value, shape)
  if type(value) ~= "table" then
    return false
  end
  for field, kind in pairs(shape) do
    if type(value[field]) ~= kind then
      return false
    end
  end
  return true
end

-- Keeps the entries of a list that pass `ok`, so one damaged entry does not cost the whole night.
---@param list any[]
---@param ok fun(entry: table): boolean
---@return table[]
local function keep(list, ok)
  local out = {}
  for i = 1, #list do
    if type(list[i]) == "table" and ok(list[i]) then
      out[#out + 1] = list[i]
    end
  end
  return out
end

---@param list any[]
---@param shape RaidNightShape
---@return table[]
local function keepShaped(list, shape)
  return keep(list, function(entry)
    return fits(entry, shape)
  end)
end

-- `d` is the one field of a pull that may be missing.
---@param pull table
---@return boolean
local function isPull(pull)
  return fits(pull, Store.SHAPES.pull) and (pull.d == nil or type(pull.d) == "number")
end

-- The names in the order list that still have a whole person behind them.
---@param order any[]
---@param people table<string, any>
---@return string[]
local function knownPeople(order, people)
  local out = {}
  for i = 1, #order do
    local key = order[i]
    if type(key) == "string" and fits(people[key], Store.SHAPES.person) then
      out[#out + 1] = key
    end
  end
  return out
end

-- A saved session with the shape the rest of the addon relies on, or nil. Entries inside it that are damaged
-- are dropped.
---@param session any
---@return RaidNightSession?
local function repairSession(session)
  if not fits(session, Store.SHAPES.session) or session.v ~= 1 then
    return nil
  end
  session.order = knownPeople(session.order, session.people)
  session.pulls = keep(session.pulls, isPull)
  session.checks = keepShaped(session.checks, Store.SHAPES.check)
  session.loot = keepShaped(session.loot, Store.SHAPES.loot)
  return session
end

-- The saved sessions that can be used, in their order.
---@param saved any
---@return RaidNightSession[]
function Store.repairSessions(saved)
  local sessions = {}
  if type(saved) == "table" then
    for i = 1, #saved do
      local session = repairSession(saved[i])
      if session then
        sessions[#sessions + 1] = session
      end
    end
  end
  return sessions
end

-- The items the desk left to the leader: a set of item ids. Anything else in it is dropped.
---@param byHand any
---@return table<integer, true>
function Store.repairByHand(byHand)
  local out = {}
  if type(byHand) == "table" then
    for itemId, left in pairs(byHand) do
      if type(itemId) == "number" and left == true then
        out[itemId] = true
      end
    end
  end
  return out
end

-- The loot desk's drops and finished rolls, so a reload in the middle of handing out loot loses nothing.
---@param desk any
---@return RaidNightSavedDesk
function Store.repairDesk(desk)
  if not fits(desk, Store.SHAPES.desk) then
    desk = { drops = {}, results = {} }
  end
  if type(desk.source) ~= "string" then
    desk.source = nil
  end
  if type(desk.at) ~= "number" then
    desk.at = nil
  end
  desk.byHand = Store.repairByHand(desk.byHand)
  desk.drops = keepShaped(desk.drops, Store.SHAPES.drop)
  for itemId, result in pairs(desk.results) do
    if type(itemId) ~= "number" or not fits(result, Store.SHAPES.result) then
      desk.results[itemId] = nil
    end
  end
  return desk
end

-- The players the leader no longer invites: the raid they were skipped in and a set of names. Anything else
-- saved in its place is dropped, and names without a raid are nobody's.
---@param skips any
---@return RaidNightSavedSkips
function Store.repairSkips(skips)
  local out = { names = {} }
  if type(skips) ~= "table" or type(skips.raid) ~= "string" or type(skips.names) ~= "table" then
    return out
  end
  out.raid = skips.raid
  for name, skipped in pairs(skips.names) do
    if type(name) == "string" and skipped == true then
      out.names[name] = true
    end
  end
  return out
end
