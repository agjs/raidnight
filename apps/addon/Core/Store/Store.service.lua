-- Store: what the addon keeps between play sessions, in RaidNightDB (one table for the whole account, so a leader
-- who swaps characters keeps the raid). Everything read back from disk is checked before it is used
-- (Store.repair.utils.lua).
local _, ns = ...
---@class CoreStore
local Store = ns.module("Core.Store")

-- Written by a newer addon (the player went back a version, or shares the account folder with another
-- install). That data is left exactly as it is: this version works in memory and saves nothing.
---@return RaidNightSaved
local function workInMemory()
  Store.db = Store.fresh()
  local settings = {}
  for key, value in pairs(Store.DEFAULTS) do
    settings[key] = value
  end
  Store.db.settings = settings
  Store.readOnly = true
  return Store.db
end

---@param db table
local function repairSettings(db)
  if type(db.settings) ~= "table" then
    db.settings = {}
  end
  for key, value in pairs(Store.DEFAULTS) do
    if type(db.settings[key]) ~= type(value) then
      db.settings[key] = value
    end
  end
end

---@param db table
---@param readPlan fun(raw: any): RaidNightPlan?
local function repairPlan(db, readPlan)
  if db.plan ~= nil then
    db.plan = readPlan(db.plan) -- nil when the saved plan no longer reads
    if not db.plan then
      db.planFrom = nil
    end
  end
  if db.plan == nil or type(db.planAt) ~= "number" then
    db.planAt = nil
  end
end

-- Reads RaidNightDB. `readPlan` is Plan.read, passed in so this file needs no feature.
---@param readPlan fun(raw: any): RaidNightPlan?
---@return RaidNightSaved
function Store.load(readPlan)
  local db = RaidNightDB
  if type(db) ~= "table" or type(db.schema) ~= "number" then
    db = Store.fresh()
  elseif db.schema > Store.SCHEMA then
    return workInMemory()
  end
  Store.readOnly = false
  repairSettings(db)
  repairPlan(db, readPlan)
  db.sessions = Store.repairSessions(db.sessions)
  db.desk = Store.repairDesk(db.desk)
  db.skips = Store.repairSkips(db.skips)
  RaidNightDB = db
  Store.db = db
  return db
end

---@param key RaidNightSettingKey
---@return any
function Store.setting(key)
  return Store.db.settings[key]
end

---@param key RaidNightSettingKey
---@param value any
function Store.set(key, value)
  Store.db.settings[key] = value
end

-- ---------- the plan ----------

-- `from` is "site" for a plan the player pasted, or the name of the leader whose addon sent it. `at` is when.
---@param plan RaidNightPlan
---@param from string
---@param at number?
function Store.savePlan(plan, from, at)
  Store.db.plan = plan
  Store.db.planFrom = from
  Store.db.planAt = at
end

---@return RaidNightPlan? plan
---@return string? from
---@return number? at
function Store.plan()
  return Store.db.plan, Store.db.planFrom, Store.db.planAt
end

function Store.clearPlan()
  Store.db.plan = nil
  Store.db.planFrom = nil
  Store.db.planAt = nil
end

-- ---------- the players no longer invited ----------

-- The names skipped in this raid's plan. What was skipped in another raid's plan, or with no plan, is forgotten
-- here: a different raid starts with nobody skipped.
---@param raidId string?
---@return table<string, true>
function Store.skips(raidId)
  if Store.db.skips.raid ~= raidId then
    Store.db.skips = { raid = raidId, names = {} }
  end
  return Store.db.skips.names
end

-- ---------- test mode ----------

---@type RaidNightSaved?
local setAside -- the saved data, while test mode works on something else

-- Sets the saved data aside and works in memory instead: the same settings, no plan, nothing recorded. Nothing
-- done from here on reaches RaidNightDB, so a reload or a logout saves the data as it was.
function Store.startScratch()
  if setAside then
    return
  end
  setAside = Store.db
  local scratch = Store.fresh()
  for key, value in pairs(setAside.settings) do
    scratch.settings[key] = value
  end
  Store.db = scratch
end

-- Forgets the scratch data and works on the saved data again.
function Store.endScratch()
  if setAside then
    Store.db = setAside
    setAside = nil
  end
end
