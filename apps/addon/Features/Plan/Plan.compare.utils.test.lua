local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Plan/" }))
local Plan = ns.module("Features.Plan")

describe("Plan line-up", function()
  local plan = Plan.read(fixtures.rawPlan())
  local index = Plan.index(plan)

  it("says who is missing, who is sitting out and who is not in the plan", function()
    local members = fixtures.members()
    members[4].online = false -- Vexa is in the group but offline
    members[5] = { name = "Hollow Ashfall", online = true } -- benched for boss 1, but here
    members[6] = { name = "Stranger", online = true }
    local result = Plan.compare(plan, index, 1, members)
    expect(#result.missing).toBe(1)
    expect(result.missing[1].n).toBe("Vexa")
    expect(result.sitting[1].n).toBe("Hollow")
    expect(result.unknown).toEqual({ "Stranger" })
  end)

  it("splits the players a leader skipped from those still to invite, in their order", function()
    local wanted, left = Plan.withoutSkipped(plan.players, { ["Mendra Thornwick"] = true, ["Nobody Here"] = true })
    expect(#wanted).toBe(4)
    expect(wanted[2].n).toBe("Quill")
    expect(#left).toBe(1)
    expect(left[1].n).toBe("Mendra")
    expect(#Plan.withoutSkipped(plan.players, nil)).toBe(5)
  end)

  it("lists who leaves and who joins between two bosses", function()
    local changes = Plan.changes(plan, 1, 2)
    expect(changes.out[1].n).toBe("Vexa")
    expect(changes["in"][1].n).toBe("Hollow")
    expect(#Plan.changes(plan, 2, 9).out).toBe(0)
  end)

  it("compares with nobody when the plan has no such boss", function()
    local members = fixtures.members()
    members[5] = { name = "Stranger", online = true }
    expect(Plan.compare(plan, index, 9, members)).toEqual({ missing = {}, sitting = {}, unknown = { "Stranger" } })
  end)
end)
