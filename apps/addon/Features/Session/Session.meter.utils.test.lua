local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Session/" }))
local Session = ns.module("Features.Session")

describe("Session meter", function()
  it("keeps meter totals only for people it saw, and only real amounts", function()
    local session = Session.new(nil, 1000)
    Session.pullStart(session, 501, "Chillhowl", fixtures.members(), 1100)
    local pull = Session.pullEnd(session, 501, true, fixtures.members(), 1400)
    Session.meter(session, pull, {
      dmg = {
        { "Quill Greymantle", 120000.7 },
        { "A Passing Pet", 500 },
        { "Vexa Nightbloom", 0 },
        { "Brakk Stonehollow", "secret" },
      },
      heal = { { "Mendra Thornwick", 90000 } },
    })
    expect(pull.dmg).toEqual({ [Session.key("Quill Greymantle")] = 120000 })
    expect(pull.heal[Session.key("Mendra Thornwick")]).toBe(90000)
    expect(pull.taken).toBeNil()
  end)
end)
