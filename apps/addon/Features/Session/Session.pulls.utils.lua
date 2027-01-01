-- Boss pulls: when a fight started and ended, who was there and who was dead at the end. Pure.
local _, ns = ...
---@class FeaturesSession
local Session = ns.module("Features.Session")

---@param session RaidNightSession
---@return RaidNightPull?
function Session.openPull(session)
  local pull = session.pulls[#session.pulls]
  if pull and pull.d == nil then
    return pull
  end
  return nil
end

---@param pull RaidNightPull
---@param kill boolean
---@param now number
local function close(pull, kill, now)
  pull.d = math.max(0, now - pull.t)
  pull.kill = kill
  Session.settleDeaths(pull)
end

-- A boss fight starts. An earlier fight that never ended (a reload mid-fight) is closed as a wipe first.
---@param session RaidNightSession
---@param encounterId integer
---@param encounterName string
---@param members RaidNightMember[]
---@param now number
---@param countDeaths boolean? the game's death events will be counted during this fight
---@return RaidNightPull?
function Session.pullStart(session, encounterId, encounterName, members, now, countDeaths)
  local open = Session.openPull(session)
  if open then
    -- nobody listened while the game was reloading, so its deaths are not all counted
    Session.deathsUnsure(open)
    close(open, false, now)
  end
  if #session.pulls >= Session.MAX_PULLS then
    return nil
  end
  local pull =
    { e = encounterId, name = encounterName, t = now, present = Session.seen(session, members, now), dead = {} }
  if countDeaths then
    pull.died = {}
  end
  session.pulls[#session.pulls + 1] = pull
  return pull
end

-- Adds the keys that are not in the list yet.
---@param list string[]
---@param keys string[]
local function addMissing(list, keys)
  local already = {}
  for i = 1, #list do
    already[list[i]] = true
  end
  for i = 1, #keys do
    if not already[keys[i]] then
      list[#list + 1] = keys[i]
    end
  end
end

---@param pull RaidNightPull
---@param members RaidNightMember[]
local function noteDead(pull, members)
  for i = 1, #members do
    local member = members[i]
    if member.name and member.dead then
      pull.dead[#pull.dead + 1] = Session.key(member.name)
    end
  end
end

-- A boss fight ends. Returns the pull, or nil when no fight with that id was open.
---@param session RaidNightSession
---@param encounterId integer?
---@param kill boolean
---@param members RaidNightMember[]
---@param now number
---@return RaidNightPull?
function Session.pullEnd(session, encounterId, kill, members, now)
  local pull = Session.openPull(session)
  if not pull or pull.e ~= encounterId then
    return nil
  end
  close(pull, kill == true, now)
  -- someone who joined during the fight was there too
  addMissing(pull.present, Session.seen(session, members, now))
  noteDead(pull, members)
  return pull
end

-- The last time each boss was killed, by encounter id: { [id] = pull }.
---@param session RaidNightSession
---@return table<integer, RaidNightPull>
function Session.kills(session)
  local kills = {}
  for i = 1, #session.pulls do
    local pull = session.pulls[i]
    if pull.kill then
      kills[pull.e] = pull
    end
  end
  return kills
end
