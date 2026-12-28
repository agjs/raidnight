local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors
local printed = scenarios.printed

describe("Slash.run", function()
  it("reads the first word, in any case and with spaces around it", function()
    local ns = start()
    ns.module("Commands.Slash").run("  PLAN  please")
    expect(ns.module("UI.Window.TextPanel").mode()).toBe("import")
    noErrors()
  end)

  it("lists every line of the help for a word it does not know", function()
    local ns = start()
    local Slash = ns.module("Commands.Slash")
    Slash.run("dance")
    for _, line in ipairs(Slash.HELP) do
      expect(printed(line)).toBe(true)
    end
    noErrors()
  end)

  it("says when there is no plan to sort by", function()
    local ns = start()
    ns.module("Commands.Slash").run("sort")
    expect(printed("There is no raid plan yet.")).toBe(true)
    noErrors()
  end)

  it("turns the raid chat announcements off and on", function()
    local ns = start()
    local Slash, Store = ns.module("Commands.Slash"), ns.module("Core.Store")
    Slash.run("quiet")
    expect(Store.setting("announce")).toBe(false)
    Slash.run("quiet")
    expect(Store.setting("announce")).toBe(true)
    noErrors()
  end)

  it("turns handing out every loot on and off, and says which it is now", function()
    local ns = start()
    local Slash, Store = ns.module("Commands.Slash"), ns.module("Core.Store")
    expect(Store.setting("autoLoot")).toBe(false)
    Slash.run("auto")
    expect(Store.setting("autoLoot")).toBe(true)
    expect(printed("Automatic hand-out is on: every loot you open as master looter is handed out by itself.")).toBe(
      true
    )
    Slash.run("auto")
    expect(Store.setting("autoLoot")).toBe(false)
    expect(printed("Automatic hand-out is off: loot waits for your click on Hand out this loot.")).toBe(true)
    noErrors()
  end)
end)
