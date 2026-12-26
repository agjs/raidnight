local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Session = ns.module("UI.Views"), ns.module("Features.Session")
local actions = views.actions

describe("Views.raid", function()
  it("explains how to get a plan when there is none", function()
    local rows = Views.raid({ plan = nil })
    expect(Views.text(rows)).toContain("No raid plan yet")
    expect(actions(rows)).toEqual({ "import" })
  end)

  it("shows the next boss and that nobody is missing", function()
    local text = Views.text(Views.raid(views.context(ns)))
    expect(text).toContain("The Barrow Deeps")
    expect(text).toContain("Next boss  Chillhowl")
    expect(text).toContain("Missing  0")
  end)

  it("lists who is missing and lets a leader invite them", function()
    local members = fixtures.members()
    table.remove(members, 4)
    local rows = Views.raid(views.context(ns, { members = members }))
    expect(Views.text(rows)).toContain("Vexa Nightbloom")
    expect(actions(rows)).toContain("invite")
  end)

  it("gives a member no leader actions", function()
    local members = fixtures.members()
    table.remove(members, 4)
    local rows = Views.raid(views.context(ns, { members = members, canLead = false, from = "Brakk" }))
    expect(actions(rows)).toEqual({ "import" })
    expect(Views.text(rows)).toContain("Sent by Brakk.")
  end)

  it("moves to the next boss after a kill, and says who swaps", function()
    local ctx = views.context(ns)
    local session = Session.new("raid-1", 1000)
    Session.pullStart(session, 501, "Deepscar Matriarch", fixtures.members(), 1100)
    Session.pullEnd(session, 501, true, fixtures.members(), 1400)
    ctx.session = session
    local rows = Views.raid(ctx)
    local text = Views.text(rows)
    expect(text).toContain("Next boss  Well of Sorrow")
    expect(text).toContain("For Well of Sorrow: Vexa Nightbloom sits out, Hollow Ashfall comes in.")
    expect(actions(rows)).toContain("say")
  end)

  it("says so when every boss is down", function()
    local ctx = views.context(ns)
    local session = Session.new("raid-1", 1000)
    for id, name in pairs({ [501] = "Chillhowl", [502] = "Well of Sorrow" }) do
      Session.pullStart(session, id, name, fixtures.members(), 1100)
      Session.pullEnd(session, id, true, fixtures.members(), 1400)
    end
    ctx.session = session
    expect(Views.text(Views.raid(ctx))).toContain("All bosses are down")
  end)

  it("asks a player outside a group to join it", function()
    expect(Views.text(Views.raid(views.context(ns, { inGroup = false, members = {} })))).toContain(
      "Join the raid group"
    )
  end)
end)
