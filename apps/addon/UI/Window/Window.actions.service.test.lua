local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors
local said = scenarios.said
local printed = scenarios.printed
local night = scenarios.night

describe("Window.actions", function()
  it("does nothing for a row without an action", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("")
    ns.module("UI.Window.Actions").run(false)
    expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
    noErrors()
  end)

  it("says a sentence to the group", function()
    local ns = night()
    ns.module("UI.Window.Actions").run({ type = "say", text = "Swap before the next boss." })
    expect(said("Swap before the next boss.")).toBe(true)
    noErrors()
  end)

  it("shares a boss's strategy as one line of chat for everyone and one for each role", function()
    local ns = night()
    local before = #mock.registry.said
    ns.module("UI.Window.Actions").run({ type = "shareBoss", boss = "sonya-darkhallow" })
    expect(#mock.registry.said - before).toBe(5)
    expect(mock.registry.said[before + 1].channel).toBe("RAID")
    expect(said("Sonya Darkhallow: Dark at 75, 50 and 25%: stack on the tank.")).toBe(true)
    expect(said("Tanks: Fight at the outer wall, your back to it.")).toBe(true)
    expect(said("Ranged: Outside the dark: stay 10 yards apart.")).toBe(true)
    noErrors()
  end)

  it("says when to share instead while the game takes no chat from addons", function()
    local ns = night()
    rawset(_G.C_ChatInfo, "InChatMessagingLockdown", function()
      return true
    end)
    local before = #mock.registry.said
    ns.module("UI.Window.Actions").run({ type = "shareBoss", boss = "chillhowl" })
    expect(#mock.registry.said).toBe(before)
    expect(printed("Share the strategy before the pull.")).toBe(true)
    noErrors()
  end)

  it("says so when the chat does not take the strategy", function()
    local ns = start({ members = {} })
    ns.module("UI.Window.Actions").run({ type = "shareBoss", boss = "chillhowl" })
    expect(printed("The game did not take the strategy.")).toBe(true)
    noErrors()
  end)

  it("invites one player with the button of their line", function()
    local ns = night()
    ns.module("UI.Window.Actions").run({ type = "inviteOne", name = "Vexa Nightbloom" })
    expect(printed("Asked the game to invite Vexa Nightbloom.")).toBe(true)
    noErrors()
  end)

  it("pages a long list by the lines asked for, never past either end", function()
    local ns = night()
    mock.state.members = { mock.state.members[1] }
    local Actions, Context = ns.module("UI.Window.Actions"), ns.module("UI.Window.Context")
    Actions.run({ type = "page", list = "invites", by = 3 })
    expect(Context.read().paged.invites).toBe(0) -- three are missing: all of them fit
    Actions.run({ type = "page", list = "invites", by = -3 })
    expect(Context.read().paged.invites).toBe(0)
    noErrors()
  end)

  it("turns the leader's switches on and off, and the desk's own through the desk", function()
    local ns = night()
    local Actions, Store = ns.module("UI.Window.Actions"), ns.module("Core.Store")
    Actions.run({ type = "setting", key = "announce", value = false })
    expect(Store.setting("announce")).toBe(false)
    Actions.run({ type = "setting", key = "autoLoot", value = true })
    expect(Store.setting("autoLoot")).toBe(true)
    expect(ns.module("UI.Window.Context").read().settings).toEqual({
      autoLoot = true,
      announce = false,
      rollWarning = true,
    })
    noErrors()
  end)

  it("says so when there is no report to copy", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("report")
    expect(printed("Nothing has been recorded yet.")).toBe(true)
    expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
    noErrors()
  end)
end)

describe("Window.actions and the tour", function()
  it("starts test mode from the button of the empty Raid tab, and says why when it cannot", function()
    local ns = start({ members = {} })
    SlashCmdList.RAIDNIGHT("")
    mock.click("Try it with a pretend raid")
    expect(ns.module("Features.TestMode").on()).toBe(true)
    expect(mock.shows("Test: step 1 of 10")).toBe(true)
    mock.click("Leave test mode")
    expect(ns.module("Features.TestMode").on()).toBe(false)
    mock.state.combat = true
    mock.click("Try it with a pretend raid")
    expect(printed("Test mode starts only outside a group and out of combat.")).toBe(true)
    expect(ns.module("Features.TestMode").on()).toBe(false)
    noErrors()
  end)

  it("tells the tour which button was pressed, so the step that asked for it ends", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    SlashCmdList.RAIDNIGHT("test")
    local Actions, TestMode = ns.module("UI.Window.Actions"), ns.module("Features.TestMode")
    Actions.run({ type = "tour", move = "next" })
    expect(TestMode.tour().step).toBe(2)
    Actions.run({ type = "share" }) -- not what the step asks for
    expect(TestMode.tour().step).toBe(2)
    Actions.run({ type = "sort", boss = 1 })
    mock.advance(30)
    expect(TestMode.tour().step).toBe(3)
    Actions.run({ type = "tour", move = "nowhere" })
    expect(TestMode.tour().step).toBe(3)
    Actions.run({ type = "tour", move = "explore" })
    expect(TestMode.tour().free).toBe(true)
    expect(mock.button("Test").on).toBe(true)
    Actions.run({ type = "tour", move = "restart" })
    expect(TestMode.tour().step).toBe(1)
    noErrors()
  end)

  it("ends the step about the report's text when the text box closes, whichever way", function()
    for _, way in ipairs({ "Done", "Escape", "Loot" }) do
      local ns = start({ members = {}, name = "Agjs Tester" })
      SlashCmdList.RAIDNIGHT("test")
      for _ = 1, 7 do
        scenarios.followTour(ns)
      end
      expect(ns.module("Features.TestMode").tour().step).toBe(9)
      if way == "Escape" then
        local box = assert(mock.first("EditBox"))
        box:GetScript("OnEscapePressed")(box)
      else
        mock.click(way)
      end
      expect(ns.module("Features.TestMode").tour().step).toBe(10)
      expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
    end
    noErrors()
  end)
end)

describe("Window.actions on the Loot tab", function()
  local ring = require("fixtures").link(18001, "Band of the Deep")
  local cloak = require("fixtures").link(18002, "Mossy Cloak")

  ---@return table Actions
  ---@return table ns
  ---@return table Desk
  local function lootOpen()
    local Desk, ns = require("handout").start(
      { scenarios.shard, ring, cloak },
      { setup = { quality = { [18001] = 3, [18002] = 2 } } }
    )
    return ns.module("UI.Window.Actions"), ns, Desk
  end

  it("rolls for the player with the game's own roll, for main and for off spec", function()
    local ns = night()
    local Actions = ns.module("UI.Window.Actions")
    Actions.run({ type = "rollMine", high = 100 })
    Actions.run({ type = "rollMine", high = 99 })
    expect(mock.registry.rolled).toEqual({ { 1, 100 }, { 1, 99 } })
    noErrors()
  end)

  it("calls a roll off, and says so when none is going", function()
    local Actions, _, Desk = lootOpen()
    Actions.run({ type = "cancelRoll" })
    expect(printed("No roll of yours is going.")).toBe(true)
    Desk.start(17064)
    Actions.run({ type = "cancelRoll" })
    expect(Desk.roll).toBeNil()
    noErrors()
  end)

  it("opens the list of raid members for an item, gives it to the one picked, and closes the list", function()
    local Actions, ns = lootOpen()
    local Context = ns.module("UI.Window.Context")
    Actions.run({ type = "pick", item = 18001 })
    expect(Context.read().picking).toBe(18001)
    Actions.run({ type = "pick" })
    expect(Context.read().picking).toBeNil()
    Actions.run({ type = "pick", item = 18001 })
    Actions.run({ type = "giveTo", item = 18001, name = "Vexa Nightbloom" })
    expect(mock.registry.given).toEqual({ { link = ring, to = "Vexa Nightbloom" } })
    expect(Context.read().picking).toBeNil()
    noErrors()
  end)

  it("gives an item to the leader, or all of them, and says what did not go", function()
    local Actions = lootOpen()
    Actions.run({ type = "giveTo", item = 18002 })
    expect(mock.registry.given).toEqual({ { link = cloak, to = "Brakk Stonehollow" } })
    Actions.run({ type = "giveAllToMe" })
    expect(#mock.registry.given).toBe(3)
    Actions.run({ type = "giveTo", item = 555, name = "Vexa Nightbloom" })
    expect(printed("That item is no longer in the loot window.")).toBe(true)
    mock.state.candidates = {}
    Actions.run({ type = "giveAllToMe" })
    expect(printed("cannot be given that item right now")).toBe(true)
    noErrors()
  end)

  it("remembers what to do with blue and green items", function()
    local Actions, ns = lootOpen()
    Actions.run({ type = "setting", key = "lesser", value = "me" })
    expect(ns.module("Core.Store").setting("lesser")).toBe("me")
    expect(ns.module("UI.Window.Context").read().lesserMode).toBe("me")
    noErrors()
  end)
end)

describe("Window.actions in test mode", function()
  it("carries out a step of the Test tab, and warns about the report of a test", function()
    local ns = start({ members = {} })
    SlashCmdList.RAIDNIGHT("test")
    local Actions = ns.module("UI.Window.Actions")
    Actions.run({ type = "test", step = "kill" })
    expect(#ns.module("Core.Store").session().pulls).toBe(1)
    Actions.run({ type = "export" })
    local hint
    for _, object in ipairs(mock.registry.frames) do
      local text = object._kind == "FontString" and rawget(object, "_text")
      hint = hint or (text and tostring(text):find("test record", 1, true) and text)
    end
    expect(hint).toBe("A test record: do not paste it on the site.")
    noErrors()
  end)
end)
