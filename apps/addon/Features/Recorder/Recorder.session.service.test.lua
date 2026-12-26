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

describe("starting and ending a session", function()
  it("starts one only when asked, and a new one after it was finished", function()
    local Recorder = start().module("Features.Recorder")
    expect(Recorder.shouldRecord()).toBe(true)
    expect(Recorder.session(false)).toBeNil()
    local first = Recorder.session(true)
    expect(Recorder.session(false) == first).toBe(true)
    Recorder.finish()
    expect(Recorder.session(false)).toBeNil()
    expect(Recorder.session(true) == first).toBe(false)
  end)
end)
