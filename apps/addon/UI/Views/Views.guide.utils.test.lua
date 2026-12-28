local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Session = ns.module("UI.Views"), ns.module("Features.Session")

---@param tour table
---@param test table?
---@return table guide
local function guide(tour, test)
  return assert(Views.guide(views.context(ns, { testing = true, tour = tour, test = test })))
end

---@param buttons table[]
---@return string[] texts
---@return string[] moves
local function described(buttons)
  local texts, moves = {}, {}
  for index, button in ipairs(buttons) do
    texts[index], moves[index] = button.text, button.action.move
    expect(button.action.type).toBe("tour")
  end
  return texts, moves
end

describe("Views.guide", function()
  it("is there only in test mode", function()
    expect(Views.guide(views.context(ns))).toBeNil()
    expect(Views.guide(views.context(ns, { testing = true }))).toBeNil()
    expect(Views.guideText(nil)).toBe("")
  end)

  it("says on every step that this is a test, where the tour stands, and that nothing reaches the game", function()
    local shown = guide({ free = false, step = 2, of = 10, text = "Press Sort the groups.", target = "sort" })
    expect(shown.tag).toBe("Test: step 2 of 10")
    expect(shown.note).toBe("Nothing reaches the game.")
    expect(shown.text).toBe("Press Sort the groups.")
    expect(shown.primary).toBeNil()
    local texts, moves = described(shown.links)
    expect(texts).toEqual({ "Explore freely", "Leave test mode" })
    expect(moves).toEqual({ "explore", "leave" })
  end)

  it("gives the step a filled button when the game would act next", function()
    local shown = guide({ free = false, step = 1, of = 10, text = "Players are missing.", next = "Next: they join" })
    expect(shown.primary).toEqual({
      text = "Next: they join",
      action = { type = "tour", move = "next" },
      style = "primary",
    })
  end)

  it("ends with leaving as the filled button", function()
    local shown = guide({ free = false, step = 10, of = 10, text = "That was a raid night.", final = true })
    expect(shown.primary.text).toBe("Leave test mode")
    expect(shown.primary.action.move).toBe("leave")
    expect((described(shown.links))).toEqual({ "Explore freely" })
  end)

  it("says what the last step did while the player explores, and offers the tour again", function()
    local test = { sample = true, last = "2 players joined: see the Raid tab." }
    local shown = guide({ free = true, text = "Try any step on the Test tab." }, test)
    expect(shown.tag).toBe("Test mode")
    expect(shown.note).toBe("Nothing reaches the game.")
    expect(shown.text).toBe("2 players joined: see the Raid tab.")
    expect(shown.primary).toBeNil()
    local texts, moves = described(shown.links)
    expect(texts).toEqual({ "Restart the tour", "Leave test mode" })
    expect(moves).toEqual({ "restart", "leave" })
    expect(guide({ free = true, text = "Try any step on the Test tab." }, { sample = true }).text).toBe(
      "Try any step on the Test tab."
    )
    expect(guide({ free = true, text = "Try any step." }, { sample = false }).text).toBe(
      "A pretend raid from your loaded plan. Try any step on the Test tab."
    )
  end)

  it("reads as text for tests", function()
    local shown = guide({ free = false, step = 1, of = 10, text = "Players are missing.", next = "Next: they join" })
    expect(Views.guideText(shown)).toBe(table.concat({
      "Test: step 1 of 10",
      "Nothing reaches the game.",
      "Players are missing.",
      "Explore freely",
      "Leave test mode",
      "Next: they join",
    }, "\n"))
  end)
end)

describe("Views.status", function()
  it("names the plan and its next boss beside the window's title", function()
    expect(Views.status({ plan = nil })).toBe("No plan")
    expect(Views.status(views.context(ns))).toBe("The Barrow Deeps \194\183 Chillhowl")
  end)

  it("says so when all bosses are down, and names a plan without bosses alone", function()
    local ctx = views.context(ns)
    local session = Session.new("raid-1", 1000)
    for id, name in pairs({ [501] = "Chillhowl", [502] = "Well of Sorrow" }) do
      Session.pullStart(session, id, name, fixtures.members(), 1100)
      Session.pullEnd(session, id, true, fixtures.members(), 1400)
    end
    ctx.session = session
    expect(Views.status(ctx)).toBe("The Barrow Deeps \194\183 all bosses down")
    ctx = views.context(ns)
    ctx.plan.bosses = {}
    expect(Views.status(ctx)).toBe("The Barrow Deeps")
  end)
end)
