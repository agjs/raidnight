local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Plan/" }))
local Raid = ns.module("Features.Plan.Raid")

describe("Plan raid", function()
  it("keeps the fields it knows and drops the ones that do not read", function()
    local raw = fixtures.rawPlan().raid
    raw.size, raw.key, raw.extra = "ten", "", true
    expect(Raid.read(raw)).toEqual({
      id = "raid-1",
      name = "The Barrow Deeps",
      at = 1767040000,
      community = "The Late Shift",
    })
  end)

  it("needs an id and a name", function()
    expect(select(2, Raid.read({ id = "raid-1" }))).toContain("which raid")
  end)
end)
