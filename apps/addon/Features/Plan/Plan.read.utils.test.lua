local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Plan/" }))
local Plan = ns.module("Features.Plan")

describe("Plan.read", function()
  it("accepts a plan from the site and keeps what it needs", function()
    local plan = Plan.read(fixtures.rawPlan())
    expect(plan.raid.name).toBe("The Barrow Deeps")
    expect(#plan.players).toBe(5)
    expect(plan.players[5].b).toBe(true)
    expect(plan.bosses[2]["in"]).toEqual({ 1, 2, 3, 5 })
    expect(plan.holds[1].p).toBe(2)
  end)

  it("does not keep fields it does not know", function()
    local raw = fixtures.rawPlan()
    raw.players[1].secret = "x"
    raw.extra = { 1, 2, 3 }
    local plan = Plan.read(raw)
    expect(plan.players[1].secret).toBeNil()
    expect(plan.extra).toBeNil()
  end)

  it("accepts a plan with no bosses, reserves or holds", function()
    local raw = fixtures.rawPlan()
    raw.bosses, raw.reserves, raw.holds = nil, nil, nil
    local plan = Plan.read(raw)
    expect(#plan.bosses).toBe(0)
    expect(#plan.reserves).toBe(0)
  end)

  it("refuses anything that is not a plan, with a sentence to show", function()
    local function reason(change)
      local raw = fixtures.rawPlan()
      change(raw)
      local plan, err = Plan.read(raw)
      expect(plan).toBeNil()
      return err
    end
    expect(select(2, Plan.read(nil))).toContain("not a raid plan")
    expect(select(2, Plan.read({ kind = "report", v = 1 }))).toContain("not a raid plan")
    expect(reason(function(raw)
      raw.v = 2
    end)).toContain("newer")
    expect(reason(function(raw)
      raw.raid = nil
    end)).toContain("which raid")
    expect(reason(function(raw)
      raw.raid.id = 12
    end)).toContain("which raid")
    expect(reason(function(raw)
      raw.players = {}
    end)).toContain("no players")
    expect(reason(function(raw)
      raw.players[2].n = nil
    end)).toContain("Player 2")
    expect(reason(function(raw)
      raw.bosses[1]["in"] = { 1, 99 }
    end)).toContain("Boss 1")
    expect(reason(function(raw)
      raw.bosses[1]["in"] = { 1, 1 }
    end)).toContain("Boss 1")
    expect(reason(function(raw)
      raw.bosses[1]["in"] = { 1.5 }
    end)).toContain("Boss 1")
    expect(reason(function(raw)
      raw.reserves[1].i = "17064"
    end)).toContain("reserves")
    expect(reason(function(raw)
      raw.reserves[1].p = { 9 }
    end)).toContain("not in it")
    expect(reason(function(raw)
      raw.holds[1].p = 0
    end)).toContain("not in it")
  end)

  it("refuses a plan that is far too large", function()
    local raw = fixtures.rawPlan()
    for i = 1, Plan.MAX_PLAYERS + 1 do
      raw.players[i] = { n = "P" .. i }
    end
    expect(Plan.read(raw)).toBeNil()
  end)
end)
