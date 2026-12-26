local mock = require("wow-mock")

mock.install()
local Recorder = mock.loadToc("", "RaidNight").module("Features.Recorder")

describe("the rows of a ready check", function()
  local members = {
    { name = "Brakk", class = "WARRIOR", online = true, unit = "raid1" },
    { name = "Vexa", class = "ROGUE", online = false, unit = "raid2" },
  }

  it("has one row for each player online", function()
    local rows, readable = Recorder.checkRows(members, function()
      return { "Well Fed" }
    end)
    expect(#rows).toBe(1)
    expect(rows[1].name).toBe("Brakk")
    expect(rows[1].food).toBe(true)
    expect(readable).toBe(true)
  end)

  it("says when no buffs can be read", function()
    local _, readable = Recorder.checkRows(members, function()
      return {}
    end)
    expect(readable).toBe(false)
  end)
end)
