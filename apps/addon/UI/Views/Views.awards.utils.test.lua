local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Session = ns.module("UI.Views"), ns.module("Features.Session")

describe("Views.handedOut", function()
  local function night()
    local session = Session.new(nil, 1000)
    Session.seen(session, { { name = "Vexa Nightbloom", class = "ROGUE" } }, 1000)
    return session
  end

  local function handedOut(session)
    local blocks = {}
    Views.handedOut(blocks, session)
    return blocks
  end

  it("adds nothing before anything was handed out", function()
    expect(handedOut(nil)).toEqual({})
    expect(handedOut(night())).toEqual({})
  end)

  it("lists an item with who got it, by first name and class, and how", function()
    local session = night()
    Session.award(session, 17064, "Shard of the Scale", "Vexa Nightbloom", "reserve", nil, 501, 1500)
    local blocks = handedOut(session)
    expect(blocks[1].text).toBe("Handed out tonight \194\183 1")
    expect(Views.text(blocks)).toContain("Shard of the Scale  Vexa \194\183 reserve roll")
    expect(blocks[1].rows[1].right[1]).toEqual({ text = "Vexa", class = "ROGUE" })
    expect(blocks[1].rows[1].item).toEqual({ id = 17064, name = "Shard of the Scale" })
  end)

  it("says the number an item was won with, and whether that was for off spec", function()
    local session = night()
    local rolls = { { "Vexa Nightbloom", 64, "off" } }
    Session.award(session, 17001, "Plain Blade", "Vexa Nightbloom", "roll", rolls, 501, 1500)
    Session.award(session, 17002, "Plain Helm", "Vexa Nightbloom", "roll", { { "Vexa Nightbloom", 88 } }, 501, 1500)
    Session.award(session, 17003, "Plain Ring", "Vexa Nightbloom", "given", nil, 501, 1500)
    Session.award(session, 17004, "Plain Cape", "Nobody Known", "held", nil, 501, 1500)
    local text = Views.text(handedOut(session))
    expect(text).toContain("Plain Blade  Vexa \194\183 off spec \194\183 64")
    expect(text).toContain("Plain Helm  Vexa \194\183 main spec \194\183 88")
    expect(text).toContain("Plain Ring  Vexa \194\183 given")
    expect(text).toContain("Plain Cape  Nobody \194\183 held")
  end)

  it("lists only the newest awards, newest first, and counts them all", function()
    local session = night()
    for number = 1, 8 do
      Session.award(session, 17000 + number, "Item " .. number, "Vexa Nightbloom", "roll", nil, 501, 1500)
    end
    local blocks = handedOut(session)
    expect(blocks[1].text).toBe("Handed out tonight \194\183 8")
    expect(#blocks[1].rows).toBe(Views.AWARDS_SHOWN)
    expect(blocks[1].rows[1].parts[1].text).toBe("Item 8")
    expect(blocks[1].rows[6].parts[1].text).toBe("Item 3")
  end)
end)
