local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Session = ns.module("UI.Views"), ns.module("Features.Session")
local actions = views.actions

local SETTINGS = { autoLoot = false, announce = true, rollWarning = true }

---@param overrides table?
---@return table[] blocks
local function leader(overrides)
  local ctx = { settings = SETTINGS, pastedAt = "20:41" }
  for key, value in pairs(overrides or {}) do
    ctx[key] = value
  end
  return Views.leader(views.context(ns, ctx))
end

describe("Views.leader", function()
  it("says who sees the tab, then the plan, the loot desk's switches and test mode", function()
    local blocks = leader()
    expect(blocks[1]).toEqual({ kind = "caption", text = "Only you and your assistants see this tab" })
    expect({ blocks[2].text, blocks[3].text, blocks[4].text }).toEqual({ "The plan", "Loot", "Practice" })
  end)

  it("names the plan in use with where it came from, and holds its two buttons", function()
    local blocks = leader()
    local plan = blocks[2]
    expect(plan.note).toBe("In use")
    expect(plan.rows[1].text).toBe("The Barrow Deeps")
    expect(plan.rows[1].note).toBe("Pasted from the site at 20:41 \194\183 5 players, 2 bosses, 3 reserves")
    expect(plan.rows[1].buttons[1]).toEqual({
      text = "Paste a newer plan",
      action = { type = "import" },
      style = "primary",
    })
    expect(plan.rows[2].text).toBe("Send the plan to the raid")
    expect(plan.rows[2].buttons[1]).toEqual({ text = "Send", action = { type = "share" }, disabled = false })
  end)

  it("cannot send a plan that another leader sent, or outside a group", function()
    local sent = leader({ from = "Brakk Stonehollow", pastedAt = false })
    expect(sent[2].rows[1].note).toBe("Sent by Brakk Stonehollow \194\183 5 players, 2 bosses, 3 reserves")
    expect(views.button(sent, "Send").disabled).toBe(true)
    expect(views.button(leader({ inGroup = false }), "Send").disabled).toBe(true)
  end)

  it("asks for a plan when there is none", function()
    local blocks = Views.leader({ plan = nil, settings = SETTINGS })
    expect(blocks[2].note).toBeNil()
    expect(Views.text(blocks)).toContain("No raid plan yet")
    expect(views.button(blocks, "Paste the raid plan").action).toEqual({ type = "import" })
  end)

  it("shows every switch with the half in use lit, and what its state means", function()
    local rows = leader()[3].rows
    expect(#rows).toBe(4)
    expect(rows[1].text).toBe("Hand out by itself")
    expect(rows[1].note).toBe("Off: you start each roll and give each item with a click")
    expect(rows[1].buttons).toEqual({
      { text = "On", style = "off", action = { type = "setting", key = "autoLoot", value = true } },
      { text = "Off", style = "on", action = { type = "setting", key = "autoLoot", value = false } },
    })
    expect(rows[2].text).toBe("Raid warning when a roll starts")
    expect(rows[2].buttons[1].style).toBe("on")
    expect(rows[2].buttons[1].action.key).toBe("rollWarning")
    expect(rows[3].text).toBe("Say rolls in raid chat")
    expect(rows[3].buttons[2].action).toEqual({ type = "setting", key = "announce", value = false })
    local quiet = leader({ settings = { autoLoot = true, announce = false, rollWarning = false } })[3].rows
    expect(quiet[1].note).toContain("On: every loot")
    expect(quiet[3].note).toBe("Off: the addon says nothing to the raid")
  end)

  it("asks what to do with blue and green items in three ways, the one in use lit", function()
    local function row(mode)
      return leader({ lesserMode = mode })[3].rows[4]
    end
    local ask = row(nil)
    expect(ask.kind).toBe("setting")
    expect(ask.text).toBe("Blue and green items")
    expect(ask.note).toBe("You give each away on the Loot tab")
    expect(ask.buttons).toEqual({
      { text = "Ask me", style = "on", action = { type = "setting", key = "lesser", value = "ask" } },
      { text = "To me", style = "off", action = { type = "setting", key = "lesser", value = "me" } },
      { text = "Roll", style = "off", action = { type = "setting", key = "lesser", value = "roll" } },
    })
    expect(row("me").buttons[2].style).toBe("on")
    expect(row("me").note).toBe("Yours as soon as you open the loot")
    expect(row("roll").buttons[3].style).toBe("on")
    expect(row("roll").note).toBe("Rolled for like any other item")
  end)

  it("tells the raid who swaps before the next boss, once a boss is down", function()
    expect(views.button(leader(), "Tell the raid")).toBeNil()
    local session = Session.new("raid-1", 1000)
    Session.pullStart(session, 501, "Chillhowl", fixtures.members(), 1100)
    Session.pullEnd(session, 501, true, fixtures.members(), 1400)
    local blocks = leader({ session = session })
    local row = blocks[2].rows[3]
    expect(row.text).toBe("Swaps before Well of Sorrow")
    expect(row.note).toBe("Vexa Nightbloom sits out, Hollow Ashfall comes in.")
    expect(views.button(blocks, "Tell the raid").action).toEqual({
      type = "say",
      text = "For Well of Sorrow: Vexa Nightbloom sits out, Hollow Ashfall comes in.",
    })
  end)

  it("starts test mode outside a group, and leaves it from inside", function()
    local alone = leader({ inGroup = false })
    expect(views.button(alone, "Start").action).toEqual({ type = "tour", move = "start" })
    expect(views.button(alone, "Start").disabled).toBe(false)
    expect(views.button(leader(), "Start").disabled).toBe(true)
    expect(Views.text(leader())).toContain("Leave your group first")
    local testing = leader({ testing = true })
    expect(views.button(testing, "Leave").action).toEqual({ type = "tour", move = "leave" })
    expect(actions(testing)).toContain("tour")
  end)
end)
