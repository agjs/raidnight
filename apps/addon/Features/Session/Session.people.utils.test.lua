local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Session/" }))
local Session = ns.module("Features.Session")

describe("Session attendance", function()
  it("notes when each person was first and last seen", function()
    local session = Session.new("raid-1", 1000)
    Session.seen(session, fixtures.members(), 1000)
    local members = fixtures.members()
    table.remove(members, 4) -- Vexa left
    Session.seen(session, members, 1600)
    expect(session.people[Session.key("Brakk Stonehollow")].first).toBe(1000)
    expect(session.people[Session.key("Brakk Stonehollow")].last).toBe(1600)
    expect(session.people[Session.key("Vexa Nightbloom")].last).toBe(1000)
    expect(#session.order).toBe(4)
    expect(session.last).toBe(1600)
  end)

  it("does not count someone who is offline as present", function()
    local session = Session.new(nil, 1000)
    local members = fixtures.members()
    members[2].online = false
    local present = Session.seen(session, members, 1000)
    expect(#present).toBe(3)
    expect(session.people[Session.key("Mendra Thornwick")]).toBeNil()
  end)

  it("treats one character written two ways as one person", function()
    local session = Session.new(nil, 1000)
    Session.seen(session, { { name = "Brakk Stonehollow", online = true } }, 1000)
    Session.seen(session, { { name = "brakk-stonehollow", online = true } }, 1100)
    expect(#session.order).toBe(1)
  end)

  it("stops adding people at its limit", function()
    local session = Session.new(nil, 1000)
    local crowd = {}
    for i = 1, Session.MAX_PEOPLE + 20 do
      crowd[i] = { name = "Player" .. i, online = true }
    end
    Session.seen(session, crowd, 1000)
    expect(#session.order).toBe(Session.MAX_PEOPLE)
  end)
end)

describe("Session people", function()
  it("fills in a class that was not known at first", function()
    local session = Session.new(nil, 1000)
    Session.seen(session, { { name = "Brakk" } }, 1000)
    Session.seen(session, { { name = "Brakk", class = "WARRIOR" } }, 1001)
    expect(session.people[Session.key("Brakk")].class).toBe("WARRIOR")
  end)
end)
