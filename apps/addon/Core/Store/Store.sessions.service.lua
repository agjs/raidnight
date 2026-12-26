-- The recorded nights kept in the saved data.
local _, ns = ...
---@class RaidNightSession
---@field closed boolean? no more is recorded into it

---@class CoreStore
local Store = ns.module("Core.Store")

-- The session being recorded, or nil.
---@return RaidNightSession?
function Store.session()
  local sessions = Store.db.sessions
  local last = sessions[#sessions]
  if last and not last.closed then
    return last
  end
  return nil
end

-- Adds a new session and drops the oldest ones past the limit.
---@param session RaidNightSession
---@return RaidNightSession
function Store.addSession(session)
  local sessions = Store.db.sessions
  local open = Store.session()
  if open then
    open.closed = true
  end
  sessions[#sessions + 1] = session
  while #sessions > Store.MAX_SESSIONS do
    table.remove(sessions, 1)
  end
  return session
end

function Store.closeSession()
  local open = Store.session()
  if open then
    open.closed = true
  end
end

-- The most recent session, open or closed: what the report is made from.
---@return RaidNightSession?
function Store.lastSession()
  return Store.db.sessions[#Store.db.sessions]
end
