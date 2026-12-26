local fixtures = require("fixtures")
local mock = require("wow-mock")

---@param initial table?
---@return table ns
local function start(initial)
  local members = fixtures.members()
  members[1].rank = 2
  local state = { members = members }
  for key, value in pairs(initial or {}) do
    state[key] = value
  end
  mock.install(state)
  return mock.loadToc("", "RaidNight")
end

describe("watching the raid", function()
  it("notes someone who joins while a session is open", function()
    local ns = start()
    local Recorder = ns.module("Features.Recorder")
    local session = Recorder.session(true)
    table.insert(mock.state.members, { name = "Late Comer", class = "MAGE", online = true })
    mock.fire("GROUP_ROSTER_UPDATE")
    mock.advance(5)
    expect(session.people[ns.module("Features.Session").key("Late Comer")] ~= nil).toBe(true)
    expect(mock.registry.errors).toEqual({})
  end)
end)
