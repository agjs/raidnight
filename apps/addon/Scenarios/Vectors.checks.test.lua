-- The site and the addon must read each other's text. Two sample files are shared by both test suites:
--   vectors/plan.txt    a plan written by the site's code (apps/api/src/domain/addon.ts); read here
--   vectors/report.txt  a report written by this addon; read by the site's tests
-- Run with UPDATE_VECTORS=1 to write report.txt again after a deliberate change to the report.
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

-- One raid night with a bit of everything, on the ids the site's tests use.
---@return RaidNightReport
local function sampleReport()
  local plan = Plan.read(fixtures.rawPlan())
  local index = Plan.index(plan)
  local session = Session.new(plan.raid.id, 1767040000)
  local members = fixtures.members()
  members[5] = { name = "Stranger", class = "HUNTER", online = true }
  Session.check(session, {
    { name = "Brakk Stonehollow", class = "WARRIOR", flask = true, food = true },
    { name = "Quill Greymantle", class = "WARLOCK", flask = false, food = true },
  }, 1767040060)
  Session.pullStart(session, 501, "Chillhowl", members, 1767040100)
  Session.pullEnd(session, 501, false, members, 1767040200)
  Session.pullStart(session, 501, "Deepscar Matriarch", members, 1767040400)
  members[3].dead = true
  local pull = Session.pullEnd(session, 501, true, members, 1767040700)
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

  it("writes the report the site's tests read", function()
    local text = Codec.pack(sampleReport())
    if os.getenv("UPDATE_VECTORS") == "1" then
      local file = assert(io.open("vectors/report.txt", "w"))
      file:write(text, "\n")
      file:close()
    end
    local saved = read("vectors/report.txt")
    expect(saved ~= nil).toBe(true)
    ---@cast saved -? -- asserted on the line above
    expect(text).toBe((saved:gsub("%s+$", "")))
  end)
end)
