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

  it("says so when there is no report to copy", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("report")
    expect(printed("Nothing has been recorded yet.")).toBe(true)
    expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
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
    for _, object in ipairs(require("wow-mock").registry.frames) do
      local text = object._kind == "FontString" and rawget(object, "_text")
      hint = hint or (text and tostring(text):find("test record", 1, true) and text)
    end
    expect(hint).toBe("A test record: do not paste it on the site.")
    noErrors()
  end)
end)
