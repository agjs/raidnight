local fixtures = require("fixtures")
local mock = require("wow-mock")

mock.install()
local ns = mock.loadToc("", "RaidNight")
local Tooltip = ns.module("Features.Tooltip")
local Current = ns.module("Features.PlanInUse")
Current.importText(ns.module("Core.Codec").pack(fixtures.rawPlan()))
local plan, index = Current.plan, Current.index

describe("the lines of an item's tooltip", function()
  it("names who reserved it", function()
    expect(Tooltip.lines(plan, index, 17064)).toEqual({
      { "Raid Night: reserved by Quill Greymantle and Vexa Nightbloom", "brass" },
    })
  end)

  it("names who it is held for, and what it sells for", function()
    expect(Tooltip.lines(plan, index, 17080)[1][1]).toBe("Raid Night: held for Mendra Thornwick")
    expect(Tooltip.lines(plan, index, 17090)[1][1]).toBe("Raid Night: for sale at 500 gold")
  end)

  it("adds nothing without a plan, or for an item the plan does not name", function()
    expect(Tooltip.lines(nil, nil, 17064)).toEqual({})
    expect(Tooltip.lines(plan, index, 1)).toEqual({})
  end)

  it("names a player who reserved it twice once, with x2", function()
    local raw = fixtures.rawPlan()
    raw.reserves[1].p = { 3, 4, 4 }
    Current.importText(ns.module("Core.Codec").pack(raw))
    expect(Tooltip.lines(Current.plan, Current.index, 17064)).toEqual({
      { "Raid Night: reserved by Quill Greymantle and Vexa Nightbloom x2", "brass" },
    })
  end)
end)
