local fixtures = require("fixtures")
local mock = require("wow-mock")

---@return table ns
---@return FeaturesPlanInUse current
local function start()
  mock.install()
  local ns = mock.loadToc("", "RaidNight")
  return ns, ns.module("Features.PlanInUse")
end

---@param ns table
---@return string
local function pasted(ns)
  return ns.module("Core.Codec").pack(fixtures.rawPlan())
end

describe("the plan in use", function()
  it("takes a pasted plan as this player's own, and lets it go", function()
    local ns, PlanInUse = start()
    expect(PlanInUse.isMine()).toBe(false)
    expect(PlanInUse.importText(pasted(ns)).raid.name).toBe("The Barrow Deeps")
    expect(PlanInUse.isMine()).toBe(true)
    PlanInUse.clear()
    expect(PlanInUse.plan).toBeNil()
    expect(PlanInUse.index).toBeNil()
    expect(PlanInUse.from).toBeNil()
  end)

  it("says why a text is not a plan", function()
    local _, PlanInUse = start()
    local plan, problem = PlanInUse.importText("hello")
    expect(plan).toBeNil()
    expect(type(problem)).toBe("string")
    expect(PlanInUse.plan).toBeNil()
  end)

  it("comes back from the saved data, with who sent it", function()
    local ns, PlanInUse = start()
    local plan = assert(PlanInUse.importText(pasted(ns)))
    PlanInUse.set(plan, "Brakk Stonehollow")
    PlanInUse.restore()
    expect(PlanInUse.from).toBe("Brakk Stonehollow")
    expect(PlanInUse.isMine()).toBe(false)
  end)

  it("keeps who the leader skipped across a reload and a newer plan of the same raid", function()
    local ns, PlanInUse = start()
    PlanInUse.setSkipped("Vexa Nightbloom", true) -- no plan: nothing to skip in
    expect(PlanInUse.skipped()).toEqual({})
    assert(PlanInUse.importText(pasted(ns)))
    PlanInUse.setSkipped("Vexa Nightbloom", true)
    PlanInUse.setSkipped("Quill Greymantle", true)
    PlanInUse.setSkipped("Quill Greymantle", false)
    expect(PlanInUse.skipped()).toEqual({ ["Vexa Nightbloom"] = true })
    assert(PlanInUse.importText(pasted(ns)))
    PlanInUse.restore()
    expect(PlanInUse.skipped()).toEqual({ ["Vexa Nightbloom"] = true })
    expect(ns.module("Core.Store").db.skips.raid).toBe("raid-1")
  end)

  it("starts with nobody skipped when a plan for another raid is loaded, or the plan is let go", function()
    local ns, PlanInUse = start()
    assert(PlanInUse.importText(pasted(ns)))
    PlanInUse.setSkipped("Vexa Nightbloom", true)
    local other = fixtures.rawPlan()
    other.raid.id = "raid-2"
    assert(PlanInUse.importText(ns.module("Core.Codec").pack(other)))
    expect(PlanInUse.skipped()).toEqual({})
    PlanInUse.setSkipped("Vexa Nightbloom", true)
    PlanInUse.clear()
    expect(PlanInUse.skipped()).toEqual({})
    assert(PlanInUse.importText(ns.module("Core.Codec").pack(other)))
    expect(PlanInUse.skipped()).toEqual({})
  end)
end)
