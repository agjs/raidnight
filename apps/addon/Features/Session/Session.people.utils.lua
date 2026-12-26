-- The people of a night: one entry per character, first and last seen. Pure.
local _, ns = ...
---@class FeaturesSession
local Session = ns.module("Features.Session")
---@class FeaturesSessionPeople
local People = ns.module("Features.Session.People")
---@type CoreText
local Text = ns.module("Core.Text")

-- One key per character, however the game writes the name.
---@param name string
---@return string
function Session.key(name)
  return Text.fold(name)
end

---@param session RaidNightSession
---@param key string
---@param name string
---@param class string?
---@param now number
---@return string?
local function add(session, key, name, class, now)
  if #session.order >= Session.MAX_PEOPLE then
    return nil
  end
  session.people[key] = { name = name, class = class, first = now, last = now }
  session.order[#session.order + 1] = key
  return key
end

-- Notes one person at `now`. Returns their key, or nil when there is no name or no room left.
---@param session RaidNightSession
---@param name string
---@param class string?
---@param now number
---@return string?
function People.touch(session, name, class, now)
  local key = Session.key(name)
  if key == "" then
    return nil
  end
  local person = session.people[key]
  if not person then
    return add(session, key, name, class, now)
  end
  person.last = now
  person.class = person.class or class
  return key
end

-- Notes who is in the group right now. Only people who are online count as present.
--   members: { { name, class, online, dead }, ... }
-- Returns the keys of everyone present, in group order.
---@param session RaidNightSession
---@param members RaidNightMember[]
---@param now number
---@return string[]
function Session.seen(session, members, now)
  session.last = now
  local present = {}
  for i = 1, #members do
    local member = members[i]
    if member.name and member.online ~= false then
      local key = People.touch(session, member.name, member.class, now)
      if key then
        present[#present + 1] = key
      end
    end
  end
  return present
end
