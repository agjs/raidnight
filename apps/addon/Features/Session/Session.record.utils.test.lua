local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Session/" }))
local Session = ns.module("Features.Session")

describe("Session.hasContent", function()
  it("has nothing to send until something happened", function()
    local session = Session.new(nil, 1000)
    Session.seen(session, fixtures.members(), 1000)
    expect(Session.hasContent(session)).toBe(false)
  end)
end)

describe("Session.new", function()
  it("starts empty", function()
    local session = Session.new("raid-1", 1000)
    expect(session).toEqual({
      v = 1,
      raid = "raid-1",
      start = 1000,
      last = 1000,
      people = {},
      order = {},
      pulls = {},
      checks = {},
      loot = {},
    })
  end)
end)
