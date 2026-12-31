local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Session = ns.module("UI.Views"), ns.module("Features.Session")
local actions = views.actions

describe("Views.loot", function()
  local shard = { id = 17064, link = fixtures.link(17064, "Shard of the Scale"), name = "Shard of the Scale" }

  ---@param overrides table?
  ---@return table[] blocks
  local function loot(overrides)
    local ctx = { drops = { shard } }
    for key, value in pairs(overrides or {}) do
      ctx[key] = value
    end
    return Views.loot(views.context(ns, ctx))
  end

  it("explains itself before anything drops", function()
    local blocks = Views.loot(views.context(ns))
    expect(#blocks).toBe(1)
    expect(blocks[1].kind).toBe("empty")
    expect(Views.text(blocks)).toContain("Nothing has dropped yet")
  end)

  it("shows a drop as one item with its link, for the icon and the game's tooltip", function()
    local item = loot()[2]
    expect(item.kind).toBe("item")
    expect(item.id).toBe(17064)
    expect(item.link).toBe(shard.link)
    expect(item.name).toBe("Shard of the Scale")
  end)

  it("shows who reserved a drop, by first name and class, and lets a leader start the roll", function()
    local blocks = loot({
      info = function()
        return { reserved = { "Quill Greymantle", "Vexa Nightbloom" } }
      end,
    })
    expect(Views.text(blocks)).toContain("Reserved by Quill and Vexa")
    expect(blocks[2].claim[2]).toEqual({ text = "Quill", class = "WARLOCK" })
    expect(actions(blocks)).toEqual({ "roll" })
  end)

  it("shows a player who reserved a drop twice once, with x2", function()
    local blocks = loot({
      info = function()
        return { reserved = { "Vexa Nightbloom", "Quill Greymantle", "Vexa Nightbloom" } }
      end,
    })
    expect(Views.text(blocks)).toContain("Reserved by Vexa x2 and Quill")
    expect(blocks[2].claim[2]).toEqual({ text = "Vexa x2", class = "ROGUE" })
    expect(#blocks[2].claim).toBe(4)
  end)

  it("counts the players who reserved a drop past the third", function()
    local blocks = loot({
      info = function()
        return { reserved = { "Quill Greymantle", "Vexa Nightbloom", "Brakk Stonehollow", "Mendra Thornwick" } }
      end,
    })
    expect(Views.text(blocks)).toContain("Reserved by Quill, Vexa, Brakk and 1 more")
  end)

  it("says that anyone may roll for a drop nobody reserved", function()
    expect(Views.text(loot())).toContain("Anyone may roll")
  end)

  it("shows the rolls so far while a roll is on, the highest first", function()
    local blocks = loot({ roll = { i = 17064, rolls = { { "Quill Greymantle", 40 }, { "Vexa Nightbloom", 71 } } } })
    expect(Views.text(blocks)).toContain("Rolling: Vexa 71, Quill 40")
    expect(actions(blocks)).toEqual({ "finishRoll" })
  end)

  it("waits for rolls when a roll has none yet, and counts the rolls past the third", function()
    expect(Views.text(loot({ roll = { i = 17064, rolls = {} } }))).toContain("Waiting for rolls")
    local rolls = { { "Quill", 40 }, { "Vexa", 71 }, { "Brakk", 12 }, { "Mendra", 90 } }
    expect(Views.text(loot({ roll = { i = 17064, rolls = rolls } }))).toContain(
      "Rolling: Mendra 90, Vexa 71, Quill 40 and 1 more"
    )
  end)

  it("marks off-spec rolls, and puts them after the main-spec rolls whatever their number", function()
    local rolls = { { "Odo Fennick", 90, "off" }, { "Corvin Ashgrove", 71, "main" }, { "Quill Greymantle", 40, "off" } }
    expect(Views.text(loot({ roll = { i = 17064, rolls = rolls } }))).toContain(
      "Rolling: Corvin 71, Odo 90 (off spec), Quill 40 (off spec)"
    )
  end)

  it("says so when the item was won, or tied, with an off-spec roll", function()
    local won = { [17064] = { winners = { "Quill Greymantle" }, high = 40, tier = "off" } }
    expect(Views.text(loot({ results = won }))).toContain("Quill won with 40 (off spec)")
    local tied = { [17064] = { winners = { "Quill Greymantle", "Vexa Nightbloom" }, high = 40, tier = "off" } }
    expect(Views.text(loot({ results = tied }))).toContain("Tied on 40 (off spec): Quill and Vexa")
    local main = { [17064] = { winners = { "Quill Greymantle" }, high = 40, tier = "main" } }
    expect(Views.text(loot({ results = main }))).toContain("Quill won with 40\n")
  end)

  it("switches the roll button of the other drops off while one item is rolled for", function()
    local blade = { id = 17001, link = fixtures.link(17001, "Plain Blade"), name = "Plain Blade" }
    local blocks = loot({ drops = { shard, blade }, roll = { i = 17064, rolls = {} } })
    expect(views.button(blocks, "End the roll").disabled).toBeNil()
    expect(views.button(blocks, "Start the roll").disabled).toBe(true)
    expect(actions(blocks)).toEqual({ "finishRoll" })
  end)

  it("shows the winner and offers to hand the item over as master looter", function()
    local blocks = loot({
      results = { [17064] = { winners = { "Vexa Nightbloom" }, high = 71 } },
      canGive = true,
      receiver = function()
        return "Vexa Nightbloom"
      end,
    })
    expect(Views.text(blocks)).toContain("Vexa won with 71")
    expect(actions(blocks)).toEqual({ "roll", "give" })
    expect(views.button(blocks, "Roll again").action).toEqual({ type = "roll", item = 17064 })
    local give = assert(views.button(blocks, "Give to Vexa"))
    expect(give.action).toEqual({ type = "give", item = 17064 })
    expect(give.style).toBe("commit")
  end)

  it("says so when nobody rolled, and when a tie stands", function()
    expect(Views.text(loot({ results = { [17064] = { winners = {}, high = 0 } } }))).toContain("Nobody rolled")
    local tie = { winners = { "Quill Greymantle", "Vexa Nightbloom" }, high = 95 }
    expect(Views.text(loot({ results = { [17064] = tie } }))).toContain("Tied on 95: Quill and Vexa")
  end)

  it("offers the master looter one click for the open loot, and says which way the hand-out is going", function()
    local function heading(handOut)
      return loot({ canGive = true, handOut = handOut })[1]
    end
    expect(heading("offer")).toEqual({
      kind = "section",
      text = "Dropped",
      button = { text = "Hand out this loot", action = { type = "handOut" }, style = "commit" },
    })
    expect(heading("running")).toEqual({
      kind = "section",
      text = "Dropped",
      note = "Handing out. Close the loot to stop.",
    })
    expect(heading("always")).toEqual({
      kind = "section",
      text = "Dropped",
      note = "Automatic hand-out is on. /rn auto stops it.",
    })
    expect(actions(loot({ canGive = true, handOut = "running" }))).toEqual({ "roll" })
    local text = Views.text(loot({ canGive = true }))
    expect(text:find("Hand out this loot", 1, true)).toBeNil()
    expect(text:find("/rn auto", 1, true)).toBeNil()
  end)

  it("does not offer the click when only items for sale are left, which never go out by themselves", function()
    local blocks = loot({
      canGive = true,
      handOut = "offer",
      info = function()
        return { reserved = {}, price = 500 }
      end,
    })
    expect(blocks[1]).toEqual({ kind = "section", text = "Dropped" })
  end)

  it("keeps each of the hand-out's lines short enough for one line of the window", function()
    for _, state in ipairs({ "offer", "running", "always" }) do
      local heading = loot({ handOut = state })[1]
      expect(#(heading.note or heading.button.text) <= 52).toBe(true)
    end
  end)

  it("never offers a roll for a held item", function()
    local blocks = loot({
      info = function()
        return { reserved = {}, heldFor = "Mendra Thornwick" }
      end,
    })
    expect(Views.text(blocks)).toContain("Held for Mendra")
    expect(actions(blocks)).toEqual({})
  end)

  it("never offers a roll for an item the raid sells", function()
    local blocks = loot({
      info = function()
        return { reserved = {}, price = 500 }
      end,
    })
    expect(Views.text(blocks)).toContain("For sale at 500 gold")
    expect(actions(blocks)).toEqual({})
  end)

  it("gives a member nothing to click", function()
    expect(actions(loot({ canLead = false }))).toEqual({})
  end)

  it("lists what was handed out tonight, with how many items that is", function()
    local session = Session.new(nil, 1000)
    Session.seen(session, { { name = "Vexa Nightbloom", class = "ROGUE" } }, 1000)
    Session.award(session, 17064, "Shard of the Scale", "Vexa Nightbloom", "reserve", nil, 501, 1500)
    local blocks = Views.loot(views.context(ns, { session = session }))
    expect(Views.text(blocks)).toContain("Handed out tonight  1 item")
    expect(Views.text(blocks)).toContain("Shard of the Scale  Vexa Nightbloom")
    expect(blocks[2].right).toEqual({ text = "Vexa Nightbloom", class = "ROGUE" })
  end)

  it("lists only the newest six awards, and counts them all", function()
    local session = Session.new(nil, 1000)
    for number = 1, 8 do
      Session.award(session, 17000 + number, "Item " .. number, "Vexa Nightbloom", "roll", nil, 501, 1500)
    end
    local text = Views.text(Views.loot(views.context(ns, { session = session })))
    expect(text).toContain("Handed out tonight  8 items")
    expect(text).toContain("Item 8  Vexa Nightbloom")
    expect(text).toContain("Item 3  Vexa Nightbloom")
    expect(text:find("Item 2 ", 1, true)).toBeNil()
  end)
end)
