local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Session/" }))
local Session = ns.module("Features.Session")

describe("Session loot", function()
  it("records an award with the rolls behind it", function()
    local session = Session.new(nil, 1000)
    local record = Session.award(
      session,
      17064,
      "Shard of the Scale",
      "Vexa Nightbloom",
      "reserve",
      { { "Quill Greymantle", 40 }, { "Vexa Nightbloom", 71 } },
      501,
      1500
    )
    expect(record.how).toBe("reserve")
    expect(record.to).toBe(Session.key("Vexa Nightbloom"))
    expect(#record.rolls).toBe(2)
    expect(record.rolls[2][2]).toBe(71)
  end)

  it("treats the game's loot message after an award as the same award", function()
    local session = Session.new(nil, 1000)
    Session.award(
      session,
      17064,
      "Shard of the Scale",
      "Vexa Nightbloom",
      "reserve",
      { { "Vexa Nightbloom", 71 } },
      501,
      1500
    )
    Session.award(session, 17064, "Shard of the Scale", "Vexa Nightbloom", "looted", nil, 501, 1510)
    expect(#session.loot).toBe(1)
    expect(session.loot[1].how).toBe("reserve")
  end)

  it("fills in how an item was won when the loot message came first", function()
    local session = Session.new(nil, 1000)
    Session.award(session, 17064, "Shard of the Scale", "Vexa Nightbloom", "looted", nil, 501, 1500)
    Session.award(
      session,
      17064,
      "Shard of the Scale",
      "Vexa Nightbloom",
      "roll",
      { { "Vexa Nightbloom", 71 } },
      501,
      1505
    )
    expect(#session.loot).toBe(1)
    expect(session.loot[1].how).toBe("roll")
    expect(#session.loot[1].rolls).toBe(1)
  end)

  it("records the same item twice when it drops again later", function()
    local session = Session.new(nil, 1000)
    Session.award(session, 17064, "Shard of the Scale", "Vexa Nightbloom", "looted", nil, 501, 1500)
    Session.award(session, 17064, "Shard of the Scale", "Vexa Nightbloom", "looted", nil, 501, 1700)
    expect(#session.loot).toBe(2)
  end)

  it("refuses an award without a person or an item id, and an unknown reason becomes looted", function()
    local session = Session.new(nil, 1000)
    expect(Session.award(session, 17064, "Shard", "", "roll", nil, nil, 1500)).toBeNil()
    expect(Session.award(session, "17064", "Shard", "Vexa", "roll", nil, nil, 1500)).toBeNil()
    expect(Session.award(session, 17064, "Shard", "Vexa", "stolen", nil, nil, 1500).how).toBe("looted")
  end)

  it("keeps that a roll was for off spec, and nothing more for a main-spec roll", function()
    local session = Session.new(nil, 1000)
    local rolls = { { "Vexa Nightbloom", 64, "off" }, { "Quill Greymantle", 88, "main" } }
    local award = Session.award(session, 17064, "Shard", "Vexa Nightbloom", "roll", rolls, nil, 1500)
    expect(award.rolls).toEqual({ { award.to, 64, "off" }, { award.rolls[2][1], 88 } })
  end)
end)
