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

  it("lists a player who reserved an item twice twice, through reading, sharing and the lookups", function()
    local raw = fixtures.rawPlan()
    raw.reserves[1].p = { 4, 3 }
    raw.reserves[1].x = { 4 }
    local double = assert(Plan.read(raw))
    local reserved = Plan.item(double, Plan.index(double), 17064).reserved
    expect(#reserved).toBe(3)
    expect(reserved[1].n).toBe("Vexa")
    expect(reserved[2].n).toBe("Quill")
    expect(reserved[3]).toBe(reserved[1])
    local shared = assert(Plan.read(Plan.forSharing(double)))
    expect(shared.reserves[1].p).toEqual({ 4, 3 })
    expect(shared.reserves[1].x).toEqual({ 4 })
    expect(#Plan.item(shared, Plan.index(shared), 17064).reserved).toBe(3)
    -- a plan that names each reserver once reads as it always did
    expect(plan.reserves[1]).toEqual({ i = 17064, n = "Shard of the Scale", p = { 3, 4 } })
    expect(#Plan.item(plan, index, 17064).reserved).toBe(2)
  end)

  it("names the boss at a position of the raid, and survives sharing with it", function()
    local raw = fixtures.rawPlan()
    raw.reserves[1].b, raw.holds[1].b = 2, 1
    local placed = assert(Plan.read(raw))
    expect(Plan.bossAt(placed, placed.reserves[1].b)).toBe("Well of Sorrow")
    expect(Plan.bossAt(placed, 9)).toBeNil()
    expect(Plan.bossAt(placed, nil)).toBeNil()
    local shared = assert(Plan.read(Plan.forSharing(placed)))
    expect({ shared.reserves[1].b, shared.holds[1].b }).toEqual({ 2, 1 })
  end)

  it("says what one player has in the plan: reserves with how often, held items, bosses sat out", function()
    local raw = fixtures.rawPlan()
    raw.reserves[1].x = { 4 }
    local double = assert(Plan.read(raw))
    local reserved, held = Plan.itemsOf(double, 4)
    expect(#reserved).toBe(1)
    expect(reserved[1].item.n).toBe("Shard of the Scale")
    expect(reserved[1].times).toBe(2)
    expect(held).toEqual({})
    reserved, held = Plan.itemsOf(double, 2)
    expect(#reserved).toBe(0)
    expect(held[1].n).toBe("Crown of Frost")
    expect(Plan.sitsOut(double, 4)).toEqual({ "Well of Sorrow" })
    expect(Plan.sitsOut(double, 5)).toEqual({ "Chillhowl" })
    expect(Plan.sitsOut(double, 1)).toEqual({})
  end)
end)
