local fixtures = require("fixtures")
local mock = require("wow-mock")

describe("the tooltip hook", function()
  it("adds the lines to the game's item tooltip", function()
    mock.install()
    local link = fixtures.link(17064, "Shard of the Scale")
    local tooltip = _G.GameTooltip
    tooltip.GetItem = function()
      return "Shard of the Scale", link
    end
    tooltip._lines = {} -- the mock refuses to read a field a frame does not have yet
    local ns = mock.loadToc("", "RaidNight")
    ns.module("Features.PlanInUse").importText(ns.module("Core.Codec").pack(fixtures.rawPlan()))
    tooltip:GetScript("OnTooltipSetItem")(tooltip)
    expect(#tooltip._lines).toBe(1)
    expect(tooltip._lines[1]).toContain("Raid Night: reserved by Quill Greymantle and Vexa Nightbloom")
    expect(mock.registry.errors).toEqual({})
  end)
end)
