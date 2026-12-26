local mock = require("wow-mock")

mock.install()
local Recorder = mock.loadToc("", "RaidNight").module("Features.Recorder")

describe("the session being recorded", function()
  local plan = { raid = { id = "raid-1" } }

  it("ends with the night, or with another raid", function()
    local session = { raid = "raid-1", last = 1000 }
    expect(Recorder.isFromAnotherNight(session, plan, 1000)).toBeFalsy()
    expect(Recorder.isFromAnotherNight(session, nil, 1000 + Recorder.STALE_SECONDS)).toBeFalsy()
    expect(Recorder.isFromAnotherNight(session, plan, 1001 + Recorder.STALE_SECONDS)).toBeTruthy()
    expect(Recorder.isFromAnotherNight(session, { raid = { id = "raid-2" } }, 1000)).toBeTruthy()
    expect(Recorder.isFromAnotherNight({ last = 1000 }, plan, 1000)).toBeFalsy()
  end)

  it("gives loot to the boss just killed", function()
    local session = { pulls = { { e = 501, t = 100, d = 50, kill = true } } }
    expect(Recorder.lastKill(session, 150 + Recorder.LOOT_WINDOW_SECONDS)).toBe(501)
    expect(Recorder.lastKill(session, 151 + Recorder.LOOT_WINDOW_SECONDS)).toBeNil()
    session.pulls[1].kill = false
    expect(Recorder.lastKill(session, 150)).toBeNil()
    expect(Recorder.lastKill({ pulls = {} }, 150)).toBeNil()
  end)
end)
