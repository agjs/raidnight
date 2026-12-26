local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({
  "Core/Namespace/",
  "Core/Text/",
  "Core/Json/",
  "Core/Codec/",
  "Features/Plan/",
  "Features/Session/",
  "Features/Report/",
}))
local Plan, Session, Report = ns.module("Features.Plan"), ns.module("Features.Session"), ns.module("Features.Report")
local Codec = ns.module("Core.Codec")

---@return RaidNightSession session
---@return RaidNightPlan? plan
---@return RaidNightPlanIndex index
local function night()
  local plan = Plan.read(fixtures.rawPlan())
  local index = Plan.index(plan)
  local session = Session.new(plan.raid.id, 1000)
  local members = fixtures.members()
  members[5] = { name = "Stranger", class = "HUNTER", online = true }
  Session.check(session, { { name = "Brakk Stonehollow", class = "WARRIOR", flask = true, food = true } }, 1050)
  Session.pullStart(session, 501, "Deepscar Matriarch", members, 1100)
  members[3].dead = true
  local pull = Session.pullEnd(session, 501, true, members, 1400)
  Session.meter(session, pull, {
    dmg = { { "Quill Greymantle", 120000 }, { "Vexa Nightbloom", 150000 } },
    heal = { { "Mendra Thornwick", 90000 } },
  })
  Session.award(
    session,
    17064,
    "Shard of the Scale",
    "Vexa Nightbloom",
    "reserve",
    { { "Quill Greymantle", 40 }, { "Vexa Nightbloom", 71 } },
    501,
    1500
  )
  return session, plan, index
end

describe("Report.build", function()
  it("lists people once, with the site's id for those in the plan", function()
    local session, plan, index = night()
    local report = Report.build(session, plan, index, "0.1.0")
    expect(report.kind).toBe("report")
    expect(report.raid).toBe("raid-1")
    expect(#report.people).toBe(5)
    expect(report.people[1]).toEqual({
      n = "Brakk Stonehollow",
      c = "WARRIOR",
      id = "c-brakk",
      first = 1050,
      last = 1400,
    })
    expect(report.people[5].n).toBe("Stranger")
    expect(report.people[5].id).toBeNil()
  end)

  it("ties a pull to the plan's boss, by any of the boss's names", function()
    local session, plan, index = night()
    local pull = Report.build(session, plan, index, "0.1.0").pulls[1]
    expect(pull.p).toBe(1)
    expect(pull.kill).toBe(true)
    expect(pull.d).toBe(300)
    expect(pull["in"]).toEqual({ 1, 2, 3, 4, 5 })
    expect(pull.dead).toEqual({ 3 })
    expect(pull.dmg).toEqual({ { 3, 120000 }, { 4, 150000 } })
    expect(pull.heal).toEqual({ { 2, 90000 } })
    expect(pull.taken).toBeNil()
  end)

  it("records loot with who got it, how, and the rolls", function()
    local session, plan, index = night()
    local loot = Report.build(session, plan, index, "0.1.0").loot[1]
    expect(loot).toEqual({
      i = 17064,
      n = "Shard of the Scale",
      t = 1500,
      to = 4,
      how = "reserve",
      e = 501,
      p = 1,
      rolls = { { 3, 40 }, { 4, 71 } },
    })
  end)

  it("writes ready checks as numbers", function()
    local session, plan, index = night()
    expect(Report.build(session, plan, index, "0.1.0").checks[1]).toEqual({ t = 1050, rows = { { 1, 1, 1 } } })
  end)

  it("works without a plan", function()
    local session = night()
    local report = Report.build(session, nil, nil, "0.1.0")
    expect(report.people[1].id).toBeNil()
    expect(report.pulls[1].p).toBeNil()
  end)

  it("leaves out a fight that is still going", function()
    local session, plan, index = night()
    Session.pullStart(session, 502, "Well of Sorrow", fixtures.members(), 2000)
    expect(#Report.build(session, plan, index, "0.1.0").pulls).toBe(1)
  end)

  it("survives the trip through the copy text", function()
    local session, plan, index = night()
    local report = Report.build(session, plan, index, "0.1.0")
    expect(Codec.unpack(Codec.pack(report))).toEqual(report)
  end)
end)
