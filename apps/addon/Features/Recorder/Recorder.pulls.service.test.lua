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

describe("recording a boss fight", function()
  it("writes down the pull and how it ended", function()
    local ns = start()
    mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
    mock.advance(60)
    mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 1)
    local pull = ns.module("Core.Store").session().pulls[1]
    expect(pull.name).toBe("Chillhowl")
    expect(pull.kill).toBe(true)
    expect(pull.d).toBe(60)
    expect(mock.registry.errors).toEqual({})
  end)
end)
