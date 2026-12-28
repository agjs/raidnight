local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors
local night = scenarios.night

describe("Window.context", function()
  it("gathers what the views need", function()
    local ns = night()
    local ctx = ns.module("UI.Window.Context").read()
    expect(ctx.plan.raid.name).toBe("The Barrow Deeps")
    expect(ctx.inRaid).toBe(true)
    expect(ctx.recording).toBe(false)
    expect(#ctx.members).toBe(4)
    expect(ctx.handOut).toBeNil()
    noErrors()
  end)

  it("says when the open loot can be handed out with one click", function()
    local _, ns = require("handout").start({ scenarios.shard })
    expect(ns.module("UI.Window.Context").read().handOut).toBe("offer")
    noErrors()
  end)

  it("says why there is no report before anything is recorded", function()
    local ns = start()
    local text, err = ns.module("UI.Window").reportText()
    expect(text).toBeNil()
    expect(err).toBe("Nothing has been recorded yet.")
    noErrors()
  end)
end)
