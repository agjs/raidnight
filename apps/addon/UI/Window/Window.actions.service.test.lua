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
