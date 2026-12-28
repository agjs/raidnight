local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local group = scenarios.group
local noErrors = scenarios.noErrors
local printed = scenarios.printed

describe("TestMode", function()
  it("switches on and off, and says so each time", function()
    local ns = start({ members = {} })
    local TestMode, Api = ns.module("Features.TestMode"), ns.module("Services.Api")
    expect(TestMode.on()).toBe(false)
    expect(TestMode.status()).toBeNil()
    expect(TestMode.toggle()).toBe(true)
    expect(TestMode.on()).toBe(true)
    expect(Api.pretending()).toBe(true)
    expect(TestMode.enter()).toBe(true) -- already on: nothing changes
    expect(printed("Test mode is on: a pretend raid of 11 players.")).toBe(true)
    expect(TestMode.toggle()).toBe(true)
    expect(TestMode.on()).toBe(false)
    expect(Api.pretending()).toBe(false)
    expect(printed("Test mode is off. Your plan and your saved record are as they were.")).toBe(true)
    TestMode.leave() -- already off: not a word
    TestMode.reset()
    expect(#mock.registry.printed).toBe(3)
    noErrors()
  end)

  it("says where the pretend raid stands", function()
    local ns = start({ members = {} })
    local TestMode = ns.module("Features.TestMode")
    TestMode.enter()
    expect(TestMode.status()).toEqual({
      sample = true,
      here = 11,
      waiting = 2,
      loot = 0,
      held = { chat = 0, addon = 0, invites = 0, moves = 0, given = 0 },
    })
    noErrors()
  end)

  it("refuses with a sentence in a group, in a fight, and while a roll is still going", function()
    local ns = start({ members = group(), loot = { scenarios.shard } })
    local TestMode = ns.module("Features.TestMode")
    scenarios.pastePlan(ns)
    mock.fire("LOOT_OPENED", false, false)
    expect(ns.module("Features.LootDesk").start(17064)).toBe(true)
    expect(select(2, TestMode.enter())).toBe("Test mode starts only outside a group and out of combat.")
    mock.state.members = {}
    expect(select(2, TestMode.enter())).toBe("A roll, a sort or a share is still running. Try again when it has ended.")
    mock.advance(21)
    mock.state.combat = true
    expect(select(2, TestMode.enter())).toBe("Test mode starts only outside a group and out of combat.")
    mock.state.combat = false
    expect(TestMode.enter()).toBe(true)
    noErrors()
  end)

  it("starts again from the beginning on a reset", function()
    local ns = start({ members = {} })
    local TestMode = ns.module("Features.TestMode")
    TestMode.enter()
    TestMode.run("join")
    TestMode.run("kill")
    expect(ns.module("Core.Store").session()).toBeTruthy()
    TestMode.reset()
    expect(printed("The test starts again.")).toBe(true)
    expect(TestMode.status().waiting).toBe(2)
    expect(ns.module("Core.Store").session()).toBeNil()
    expect(RaidNightDB.sessions).toEqual({})
    noErrors()
  end)

  it("carries no roll, sort or share of the test over into the game", function()
    local ns = start({ members = {} })
    local TestMode, Desk = ns.module("Features.TestMode"), ns.module("Features.LootDesk")
    TestMode.enter()
    TestMode.run("kill")
    TestMode.run("drop")
    expect(Desk.start(990101)).toBe(true)
    expect(ns.module("Features.Groups").sort(1)).toBe(true)
    expect(ns.module("Features.Sync").share()).toBe(true)
    TestMode.leave()
    expect(Desk.roll).toBeNil()
    expect(ns.module("Features.Groups").running()).toBe(false)
    expect(ns.module("Features.Sync").isSharing()).toBe(false)
    -- the player now leads a real raid: nothing left over from the test may reach it
    mock.state.members = group()
    mock.advance(120)
    expect(scenarios.reachedTheGame()).toBe(0)
    expect(Desk.resultFor(990101)).toBeNil()
    noErrors()
  end)
end)
