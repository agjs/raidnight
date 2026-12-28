local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Session = ns.module("UI.Views"), ns.module("Features.Session")
local actions = views.actions

describe("Views.loot", function()
  local shard = { id = 17064, link = fixtures.link(17064, "Shard of the Scale"), name = "Shard of the Scale" }

  it("explains itself before anything drops", function()
    expect(Views.text(Views.loot(views.context(ns)))).toContain("Nothing has dropped yet")
  end)

  it("shows who reserved a drop and lets a leader start the roll", function()
    local rows = Views.loot(views.context(ns, {
      drops = { shard },
      info = function()
        return { reserved = { "Quill Greymantle", "Vexa Nightbloom" } }
      end,
    }))
    expect(Views.text(rows)).toContain("Reserved by Quill Greymantle and Vexa Nightbloom.")
    expect(actions(rows)).toEqual({ "roll" })
  end)

  it("shows the rolls so far while a roll is on", function()
    local rows = Views.loot(
      views.context(ns, { drops = { shard }, roll = { i = 17064, rolls = { { "Quill", 40 }, { "Vexa", 71 } } } })
    )
    expect(Views.text(rows)).toContain("Rolling: Quill 40, Vexa 71")
    expect(actions(rows)).toEqual({ "finishRoll" })
  end)

  it("shows the winner and offers to hand the item over as master looter", function()
    local rows = Views.loot(views.context(ns, {
      drops = { shard },
      results = { [17064] = { winners = { "Vexa" }, high = 71 } },
      canGive = true,
      receiver = function()
        return "Vexa"
      end,
    }))
    expect(Views.text(rows)).toContain("Vexa won with 71.")
    expect(actions(rows)).toEqual({ "roll", "give" })
  end)

  it("offers the master looter one click for the open loot, and says which way the hand-out is going", function()
    local function rows(handOut)
      return Views.loot(views.context(ns, { drops = { shard }, canGive = true, handOut = handOut }))
    end
    expect(rows("offer")[1]).toEqual({ kind = "action", text = "Hand out this loot", action = { type = "handOut" } })
    expect(rows("running")[1]).toEqual({ kind = "note", text = "Handing out this loot. Close the loot to stop." })
    expect(rows("always")[1]).toEqual({ kind = "note", text = "Automatic hand-out is always on. /rn auto stops it." })
    expect(actions(rows("running"))).toEqual({ "roll" })
    local text = Views.text(rows(nil))
    expect(text:find("Hand out this loot", 1, true)).toBeNil()
    expect(text:find("/rn auto", 1, true)).toBeNil()
  end)

  it("keeps each of the hand-out's lines short enough for one line of the window", function()
    for _, state in ipairs({ "offer", "running", "always" }) do
      local first = Views.loot(views.context(ns, { drops = { shard }, handOut = state }))[1]
      expect(#first.text <= 52).toBe(true)
    end
  end)

  it("never offers a roll for a held item", function()
    local rows = Views.loot(views.context(ns, {
      drops = { shard },
      info = function()
        return { reserved = {}, heldFor = "Mendra Thornwick" }
      end,
    }))
    expect(Views.text(rows)).toContain("Held for Mendra Thornwick. No roll.")
    expect(actions(rows)).toEqual({})
  end)

  it("never offers a roll for an item the raid sells", function()
    local rows = Views.loot(views.context(ns, {
      drops = { shard },
      info = function()
        return { reserved = {}, price = 500 }
      end,
    }))
    expect(Views.text(rows)).toContain("For sale at 500 gold. No roll.")
    expect(actions(rows)).toEqual({})
  end)

  it("gives a member nothing to click", function()
    expect(actions(Views.loot(views.context(ns, { drops = { shard }, canLead = false })))).toEqual({})
  end)

  it("lists what was handed out tonight", function()
    local session = Session.new(nil, 1000)
    Session.award(session, 17064, "Shard of the Scale", "Vexa Nightbloom", "reserve", nil, 501, 1500)
    expect(Views.text(Views.loot(views.context(ns, { session = session })))).toContain(
      "Shard of the Scale  Vexa Nightbloom"
    )
  end)
end)
