-- The site and the addon must read each other's text. Three sample files are shared by both test suites:
--   vectors/plan.txt           a plan written by the site's code (apps/api/src/domain/addon.ts); read here
--   vectors/report.txt         a report written by this addon; read by the site's tests
--   vectors/report-deaths.txt  the same night from a client that counts deaths: its pulls carry `died`
-- Run with UPDATE_VECTORS=1 to write the reports again after a deliberate change to the report.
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
local Codec, Plan, Session, Report =
  ns.module("Core.Codec"), ns.module("Features.Plan"), ns.module("Features.Session"), ns.module("Features.Report")

---@param path string
---@return string?
local function read(path)
  local file = io.open(path)
  if not file then
    return nil
  end
  local text = file:read("*a")
  file:close()
  return text
end

-- The wipe as the death events tell it: everyone dies, and Mendra a second time after being brought back.
---@param wipe RaidNightPull
local function wipeDeaths(wipe)
  for _, name in ipairs({ "Mendra Thornwick", "Quill Greymantle", "Brakk Stonehollow", "Vexa Nightbloom" }) do
    Session.death(wipe, name, true)
  end
  Session.death(wipe, "Stranger", true)
  Session.death(wipe, "Mendra Thornwick", true)
end

-- One raid night with a bit of everything, on the ids the site's tests use. With `deaths`, the night as a client
-- that counts deaths records it: the wipe from its death events, the kill from its meter.
---@param deaths boolean?
---@return RaidNightReport
local function sampleReport(deaths)
  local plan = Plan.read(fixtures.rawPlan())
  local index = Plan.index(plan)
  local session = Session.new(plan.raid.id, 1767040000)
  local members = fixtures.members()
  members[5] = { name = "Stranger", class = "HUNTER", online = true }
  Session.check(session, {
    { name = "Brakk Stonehollow", class = "WARRIOR", flask = true, food = true },
    { name = "Quill Greymantle", class = "WARLOCK", flask = false, food = true },
  }, 1767040060)
  local wipe = Session.pullStart(session, 501, "Chillhowl", members, 1767040100, deaths)
  if deaths and wipe then
    wipeDeaths(wipe)
  end
  Session.pullEnd(session, 501, false, members, 1767040200)
  Session.pullStart(session, 501, "Deepscar Matriarch", members, 1767040400, deaths)
  members[3].dead = true
  local pull = Session.pullEnd(session, 501, true, members, 1767040700)
  if deaths and pull then
    Session.meterDeaths(session, pull, { { "Quill Greymantle", 1 } })
  end
  Session.meter(session, pull, {
    dmg = { { "Quill Greymantle", 120000 }, { "Vexa Nightbloom", 150000 } },
    heal = { { "Mendra Thornwick", 90000 } },
    taken = { { "Brakk Stonehollow", 200000 } },
  })
  Session.award(
    session,
    17064,
    "Shard of the Scale",
    "Vexa Nightbloom",
    "reserve",
    { { "Quill Greymantle", 40 }, { "Vexa Nightbloom", 71 } },
    501,
    1767040800
  )
  Session.award(session, 17080, "Crown of Frost", "Zoë", "looted", nil, 501, 1767040810)
  return Report.build(session, plan, index, "0.1.0")
end

describe("shared sample files", function()
  it("reads the plan the site wrote", function()
    local text = read("vectors/plan.txt")
    expect(text ~= nil).toBe(true)
    local raw, err = Codec.unpack(text)
    expect(err).toBeNil()
    local plan, planErr = Plan.read(raw)
    expect(planErr).toBeNil()
    expect(plan.raid.name).toBe("The Barrow Deeps")
    expect(plan.raid.at).toBe(1767040000)
    expect(#plan.players).toBe(5)
    expect(Plan.fullName(plan.players[1])).toBe("Brakk Stonehollow")
    expect(plan.players[1].c).toBe("WARRIOR")
    expect(plan.players[2].b).toBe(true)
    expect(plan.bosses[1].a).toEqual({ "Deepscar Matriarch" })
    expect(#plan.bosses[1]["in"]).toBe(4)
    local index = Plan.index(plan)
    expect(#Plan.item(plan, index, 17064).reserved).toBe(2)
    expect(Plan.item(plan, index, 17080).heldFor.n).toBe("Mendra")
    expect(Plan.item(plan, index, 17090).price).toBe(500)
    expect(Plan.find(index, "Zoë Åkerlund")).toBe(5)
  end)

  -- The report is the saved sample, which UPDATE_VECTORS=1 writes first.
  ---@param report RaidNightReport
  ---@param path string
  local function isSample(report, path)
    local text = Codec.pack(report)
    if os.getenv("UPDATE_VECTORS") == "1" then
      local file = assert(io.open(path, "w"))
      file:write(text, "\n")
      file:close()
    end
    local saved = read(path)
    expect(saved ~= nil).toBe(true)
    ---@cast saved -? -- asserted on the line above
    expect(text).toBe((saved:gsub("%s+$", "")))
  end

  it("writes the report the site's tests read", function()
    isSample(sampleReport(), "vectors/report.txt")
  end)

  it("writes no deaths at all from a client that cannot count them", function()
    local report = sampleReport()
    expect(#report.pulls[2].dead).toBe(1)
    expect(report.pulls[1].died).toBeNil()
    expect(report.pulls[2].died).toBeNil()
  end)

  it("writes the report with every death of each fight, for the site's tests", function()
    local report = sampleReport(true)
    -- people: Brakk 1, Quill 2, Mendra 3, Vexa 4, Stranger 5
    expect(report.pulls[1].died).toEqual({ { 1, 1 }, { 2, 1 }, { 3, 2 }, { 4, 1 }, { 5, 1 } })
    expect(report.pulls[2].died).toEqual({ { 2, 1 } })
    isSample(report, "vectors/report-deaths.txt")
  end)
end)
