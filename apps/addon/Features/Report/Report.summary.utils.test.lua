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

describe("Report.summary", function()
  it("sums itself up", function()
    local session, plan, index = night()
    expect(Report.summary(Report.build(session, plan, index, "0.1.0"))).toEqual({
      people = 5,
      pulls = 1,
      kills = 1,
      loot = 1,
      checks = 1,
    })
  end)

  it("counts the deaths of the fights that counted them, and has none when no fight did", function()
    local session, plan, index = night()
    expect(Report.summary(Report.build(session, plan, index, "0.1.0")).deaths).toBeNil()
    Session.meterDeaths(session, session.pulls[1], { { "Quill Greymantle", 1 }, { "Quill Greymantle", 1 } })
    Session.pullStart(session, 502, "Well of Sorrow", fixtures.members(), 2000, true)
    Session.pullEnd(session, 502, true, fixtures.members(), 2100)
    expect(Report.summary(Report.build(session, plan, index, "0.1.0")).deaths).toBe(2)
  end)
end)
