local mock = require("wow-mock")

mock.install()
local Recorder = mock.loadToc("", "RaidNight").module("Features.Recorder")

describe("the meter's totals of a fight", function()
  it("keeps the kinds that have rows", function()
    local totals, found = Recorder.meterTotals(1, function(_, kind)
      return kind == "heal" and { { "Mendra", 10 } } or {}
    end)
    expect(found).toBe(true)
    expect(totals).toEqual({ heal = { { "Mendra", 10 } } })
  end)

  it("finds nothing without a fight", function()
    local totals, found = Recorder.meterTotals(nil, function()
      error("the meter is not asked")
    end)
    expect(found).toBe(false)
    expect(totals).toEqual({})
  end)
end)
