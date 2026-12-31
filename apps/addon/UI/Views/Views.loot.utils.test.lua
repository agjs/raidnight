local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Loot = ns.module("UI.Views"), ns.module("Features.Loot")
local actions = views.actions

describe("Views.loot", function()
  local shard = { id = 17064, link = fixtures.link(17064, "Shard of the Scale"), name = "Shard of the Scale" }
  local blade = { id = 17001, link = fixtures.link(17001, "Plain Blade"), name = "Plain Blade" }
  local crown = { id = 17080, link = fixtures.link(17080, "Crown of Frost"), name = "Crown of Frost" }

  ---@param overrides table?
  ---@return table[] blocks
  local function loot(overrides)
    local ctx = { drops = { shard } }
    for key, value in pairs(overrides or {}) do
      ctx[key] = value
    end
    return Views.loot(views.context(ns, ctx))
  end

  -- The card of the item that is being dealt with, and its head.
  local function card(blocks)
    for _, block in ipairs(blocks) do
      if block.lit then
        return block, block.rows[1]
      end
    end
    error("no card")
  end

  local function reservedBy(names)
    return function()
      return { reserved = names }
    end
  end

  it("explains itself before anything drops", function()
    local blocks = Views.loot(views.context(ns))
    expect(#blocks).toBe(1)
    expect(blocks[1].kind).toBe("empty")
    expect(Views.text(blocks)).toContain("Nothing has dropped yet")
  end)

  it("makes a card of the one drop, with its link for the icon and the game's tooltip", function()
    local blocks = loot()
    expect(blocks[1]).toEqual({ kind = "caption", text = "1 to hand out", status = { text = "Loot is closed" } })
    local panel, head = card(blocks)
    expect(panel.kind).toBe("panel")
    expect(head.kind).toBe("item")
    expect(head.id).toBe(17064)
    expect(head.link).toBe(shard.link)
    expect(head.name).toBe("Shard of the Scale")
  end)

  it("shows who reserved a drop, by first name and class, and lets a leader start the roll", function()
    local blocks = loot({ info = reservedBy({ "Quill Greymantle", "Vexa Nightbloom" }) })
    expect(Views.text(blocks)).toContain("Reserved by Quill and Vexa")
    local _, head = card(blocks)
    expect(head.claim[2]).toEqual({ text = "Quill", class = "WARLOCK" })
    expect(actions(blocks)).toEqual({ "roll" })
    expect(views.button(blocks, "Start the roll").style).toBe("primary")
  end)

  it("shows a player who reserved a drop twice once, with a times sign", function()
    local blocks = loot({ info = reservedBy({ "Vexa Nightbloom", "Quill Greymantle", "Vexa Nightbloom" }) })
    expect(Views.text(blocks)).toContain("Reserved by Vexa \195\1512 and Quill")
    local _, head = card(blocks)
    expect(head.claim[2]).toEqual({ text = "Vexa \195\1512", class = "ROGUE" })
    expect(#head.claim).toBe(4)
  end)

  it("counts the players who reserved a drop past the third", function()
    local names = { "Quill Greymantle", "Vexa Nightbloom", "Brakk Stonehollow", "Mendra Thornwick" }
    expect(Views.text(loot({ info = reservedBy(names) }))).toContain("Reserved by Quill, Vexa, Brakk and 1 more")
  end)

  it("says that anyone may roll for a drop nobody reserved", function()
    expect(Views.text(loot())).toContain("Nobody reserved it \194\183 anyone may roll")
  end)

  it("keeps only the first drop that needs something done as a card, and lists the others", function()
    local results = { [17001] = { winners = { "Vexa Nightbloom" }, high = 71, tier = "main" } }
    local blocks = loot({
      drops = { shard, blade, crown },
      results = results,
      receiver = function(id)
        return id == 17001 and "Vexa Nightbloom" or nil
      end,
    })
    local _, head = card(blocks)
    expect(head.id).toBe(17064)
    expect(blocks[3].text).toBe("Up next \194\183 1")
    expect(blocks[3].rows[1].kind).toBe("line")
    expect(blocks[3].rows[1].item).toEqual({ id = 17080, name = "Crown of Frost" })
    expect(blocks[4].text).toBe("Waiting \194\183 1")
    expect(Views.text({ blocks[4] })).toContain("Plain Blade   Vexa won with 71")
    expect(blocks[4].rows[1].buttons[1].text).toBe("Give to Vexa")
    expect(actions(blocks)).toEqual({ "roll", "roll", "give", "roll" })
  end)

  it("puts the item a roll is going for in the card, whichever it is, and switches the other rolls off", function()
    local roll = Loot.newRoll(17001, "Plain Blade", nil, 100)
    local blocks = loot({ drops = { shard, blade }, roll = roll })
    local panel, head = card(blocks)
    expect(head.id).toBe(17001)
    expect(panel.rows[2].kind).toBe("timer")
    expect(views.button(blocks, "End the roll").disabled).toBeNil()
    expect(views.button(blocks, "Start the roll").disabled).toBe(true)
    expect(actions(blocks)).toEqual({ "cancelRoll", "finishRoll" })
  end)

  it("says who may roll under the item a roll is going for", function()
    local function claim(roll, me)
      local _, head = card(loot({ roll = roll, me = me, canLead = false }))
      return Views.text({ { kind = "line", parts = head.claim } })
    end
    expect(claim(Loot.newRoll(17064, "Shard", nil, 100))).toBe("Nobody reserved it \194\183 anyone may roll")
    local reserve = Loot.newRoll(17064, "Shard", { "Quill Greymantle", "Vexa Nightbloom", "Vexa Nightbloom" }, 100)
    expect(claim(reserve)).toBe("Reserve roll \194\183 only the 2 who reserved it")
    expect(claim(reserve, "Quill")).toBe("You reserved it \194\183 roll now")
    expect(claim(reserve, "Vexa")).toBe("You reserved it 2 times \194\183 your best roll counts")
    local tie = Loot.rerollTie({ i = 17064, name = "Shard", winners = { "Quill", "Vexa" } }, 100)
    expect(claim(tie)).toBe("A tie \194\183 only the tied players roll")
    reserve.rerolls = 1 -- the roll-off of a reserve roll is still one of the tied players only
    expect(claim(reserve, "Quill")).toBe("A tie \194\183 only the tied players roll")
  end)

  it("gives a player without lead the buttons to roll with, for main and for off spec", function()
    local roll = Loot.newRoll(17064, "Shard", nil, 100)
    local blocks = loot({ roll = roll, me = "Quill", canLead = false })
    expect(views.button(blocks, "Roll").action).toEqual({ type = "rollMine", high = 100 })
    expect(views.button(blocks, "Roll off spec").action).toEqual({ type = "rollMine", high = 99 })
    Loot.addRoll(roll, "Quill", 40, 1, 100)
    expect(actions(loot({ roll = roll, me = "Quill", canLead = false }))).toEqual({})
  end)

  it("counts the rolls a player has left in a reserve roll, and gives no button to one who may not roll", function()
    local roll = Loot.newRoll(17064, "Shard", { "Vexa Nightbloom", "Vexa Nightbloom", "Quill Greymantle" }, 100)
    local function texts(me)
      local out = {}
      for _, button in ipairs(select(2, card(loot({ roll = roll, me = me, canLead = false }))).buttons) do
        out[#out + 1] = button.text
      end
      return out
    end
    expect(texts("Vexa")).toEqual({ "Roll \194\183 2 of 2 left" })
    expect(texts("Quill")).toEqual({ "Roll" })
    expect(texts("Brakk")).toEqual({})
    Loot.addRoll(roll, "Vexa", 40, 1, 100)
    expect(texts("Vexa")).toEqual({ "Roll \194\183 1 of 2 left" })
    Loot.addRoll(roll, "Vexa", 60, 1, 100)
    expect(texts("Vexa")).toEqual({})
  end)

  it("leaves a leader who only follows another leader's roll without the buttons that end it", function()
    local roll = Loot.newRoll(17064, "Shard", nil, 100)
    roll.following = "Brakk Stonehollow"
    local blocks = loot({ roll = roll, me = "Quill" })
    expect(actions(blocks)).toEqual({ "rollMine", "rollMine" })
    expect(blocks[1].status.text).toBe("Brakk is handing out the loot")
  end)

  it("says who won in words, who came after, and offers to hand the item over", function()
    local rolls = { { "Vexa Nightbloom", 71, "main" }, { "Quill Greymantle", 40, "main" }, { "Brakk", 97, "off" } }
    local blocks = loot({
      results = { [17064] = { winners = { "Vexa Nightbloom" }, high = 71, tier = "main", rolls = rolls } },
      canGive = true,
      receiver = function()
        return "Vexa Nightbloom"
      end,
    })
    local _, head = card(blocks)
    expect(head.win[1]).toEqual({ text = "Vexa wins", class = "ROGUE" })
    expect(head.tile).toBe("ROGUE")
    expect(Views.text(blocks)).toContain("Vexa wins  71 \194\183 main spec")
    expect(head.extra).toBe("Then Quill 40 \194\183 off spec: Brakk 97")
    expect(head.stack).toBe(true)
    expect(actions(blocks)).toEqual({ "give", "roll" })
    expect(views.button(blocks, "Roll again").action).toEqual({ type = "roll", item = 17064 })
    local give = assert(views.button(blocks, "Give to Vexa"))
    expect(give.action).toEqual({ type = "give", item = 17064 })
    expect(give.style).toBe("commit")
  end)

  it("says how the item was won: for off spec, or in a roll of the ones who reserved it", function()
    local function won(result)
      return Views.text(loot({ results = { [17064] = result } }))
    end
    expect(won({ winners = { "Quill Greymantle" }, high = 40, tier = "off" })).toContain(
      "Quill wins  40 \194\183 off spec"
    )
    local reserve = { winners = { "Quill Greymantle" }, high = 40, tier = "main", how = "reserve" }
    expect(won(reserve)).toContain("Quill wins  40 \194\183 reserve roll")
  end)

  it("shows why the item cannot be handed over under it, and switches the button off", function()
    local blocks = loot({
      results = { [17064] = { winners = { "Vexa Nightbloom" }, high = 71 } },
      receiver = function()
        return "Vexa Nightbloom"
      end,
      blocked = function()
        return "Vexa is not in the raid."
      end,
    })
    local _, head = card(blocks)
    expect(head.warn).toBe("Vexa is not in the raid.")
    expect(views.button(blocks, "Give to Vexa").disabled).toBe(true)
    expect(actions(blocks)).toEqual({ "roll" })
  end)

  it("says so when nobody rolled, and offers a roll-off when a tie stands", function()
    expect(Views.text(loot({ results = { [17064] = { winners = {}, high = 0 } } }))).toContain("Nobody rolled")
    local tie = { winners = { "Quill Greymantle", "Vexa Nightbloom" }, high = 95 }
    local blocks = loot({ results = { [17064] = tie } })
    expect(Views.text(blocks)).toContain("Quill and Vexa tied on 95")
    expect(views.button(blocks, "Roll off").action).toEqual({ type = "roll", item = 17064 })
    tie.tier = "off"
    expect(Views.text(loot({ results = { [17064] = tie } }))).toContain("Quill and Vexa tied on 95 (off spec)")
  end)

  it("never offers a roll for a held item", function()
    local blocks = loot({
      info = function()
        return { reserved = {}, heldFor = "Mendra Thornwick" }
      end,
    })
    expect(Views.text(blocks)).toContain("Held for Mendra \194\183 no roll")
    expect(actions(blocks)).toEqual({})
  end)

  it("never offers a roll for an item the raid sells, and never makes it the card before another", function()
    local function info(id)
      return { reserved = {}, price = id == 17064 and 500 or nil }
    end
    local blocks = loot({ drops = { shard, blade }, info = info })
    expect(select(2, card(blocks)).id).toBe(17001)
    expect(Views.text(blocks)).toContain("Shard of the Scale   For sale at 500 gold \194\183 no roll")
    expect(actions(blocks)).toEqual({ "roll" })
    expect(select(2, card(loot({ info = info }))).id).toBe(17064)
  end)

  it("gives a member nothing to click, and marks the item that is theirs", function()
    expect(actions(loot({ canLead = false }))).toEqual({})
    local blocks = loot({
      drops = { shard, blade },
      canLead = false,
      me = "Vexa",
      results = { [17001] = { winners = { "Vexa Nightbloom" }, high = 71 } },
      receiver = function(id)
        return id == 17001 and "Vexa Nightbloom" or nil
      end,
    })
    expect(blocks[1].text).toBe("2 dropped")
    expect(blocks[3].rows[1].pill).toEqual({ text = "Yours", look = "gold" })
    expect(Views.text({ blocks[3] })).toContain("you won with 71")
  end)
end)
