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

describe("recording a ready check", function()
  it("writes nothing for a check that was cut short", function()
    local ns = start({ buffs = { ["Brakk Stonehollow"] = { "Well Fed" } } })
    mock.fire("READY_CHECK_FINISHED", true)
    expect(ns.module("Core.Store").session()).toBeNil()
    mock.fire("READY_CHECK_FINISHED", false)
    expect(#ns.module("Core.Store").session().checks).toBe(1)
    expect(mock.registry.errors).toEqual({})
  end)
end)
