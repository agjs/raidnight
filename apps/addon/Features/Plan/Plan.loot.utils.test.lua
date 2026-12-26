local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Plan/" }))
local Plan = ns.module("Features.Plan")

describe("Plan.item", function()
  local plan = Plan.read(fixtures.rawPlan())
  local index = Plan.index(plan)

  it("says who reserved an item and who it is held for", function()
    local shard = Plan.item(plan, index, 17064)
    expect(#shard.reserved).toBe(2)
    expect(shard.reserved[1].n).toBe("Quill")
    expect(Plan.item(plan, index, 17080).heldFor.n).toBe("Mendra")
    expect(#Plan.item(plan, index, 1).reserved).toBe(0)
  end)

  it("knows an item the raid sells, and its price", function()
    expect(Plan.item(plan, index, 17090).price).toBe(500)
    expect(Plan.item(plan, index, 17064).price).toBeNil()
    expect(select(
      2,
      Plan.read((function()
        local raw = fixtures.rawPlan() ---@type any
        raw.sales[1].g = "lots"
        return raw
      end)())
    )).toContain("for sale")
  end)
end)
