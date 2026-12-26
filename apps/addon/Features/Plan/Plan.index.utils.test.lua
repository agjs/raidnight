local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Plan/" }))
local Plan = ns.module("Features.Plan")

describe("Plan.index", function()
  local plan = Plan.read(fixtures.rawPlan())
  local index = Plan.index(plan)

  it("looks players up by full and first name, and items by their id", function()
    expect(index.byFull["brakkstonehollow"]).toBe(1)
    expect(index.reserves[17064]).toBe(plan.reserves[1])
    expect(index.holds[17080]).toBe(plan.holds[1])
    expect(index.sales[17090]).toBe(plan.sales[1])
  end)

  it("drops a first name that two players share", function()
    local raw = fixtures.rawPlan()
    raw.players[6] = { n = "Brakk", s = "Ironfoot" }
    expect(Plan.index(Plan.read(raw)).byFirst["brakk"]).toBeNil()
  end)
end)
