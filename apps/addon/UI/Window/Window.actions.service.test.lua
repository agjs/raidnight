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
