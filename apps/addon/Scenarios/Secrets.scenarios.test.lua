-- A boss fight, when the game hides values from addons.
-- Every scenario ends by checking that the game's error handler saw nothing.
local fixtures = require("fixtures")
local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local group = scenarios.group
local pastePlan = scenarios.pastePlan
local noErrors = scenarios.noErrors

describe("while the game hides values", function()
  it("skips members whose names are hidden, without an error", function()
    local members = group()
    members[2].name = mock.SECRET --[[@as any]]
    local ns = start({ members = members })
    pastePlan(ns)
    mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
    mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 1)
    expect(#ns.module("Core.Store").session().pulls[1].present).toBe(3)
    noErrors()
  end)

  it("keeps only the meter amounts it can read", function()
    local ns = start({
      members = group(),
      meter = { { name = "Chillhowl", dmg = { { "Quill Greymantle", mock.SECRET }, { "Vexa Nightbloom", 150000 } } } },
    })
    mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
    mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 1)
    mock.advance(5)
    local pull = ns.module("Core.Store").session().pulls[1]
    expect(pull.dmg).toEqual({ [ns.module("Features.Session").key("Vexa Nightbloom")] = 150000 })
    noErrors()
  end)

  it("ignores chat lines, senders and boss names the game hides, without an error", function()
    local ns = start({ members = group() })
    pastePlan(ns)
    mock.state.loot = { fixtures.link(17064, "Shard of the Scale") }
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    mock.click("Start the roll")
    mock.fire("CHAT_MSG_SYSTEM", mock.SECRET)
    mock.fire("CHAT_MSG_LOOT", mock.SECRET, mock.SECRET)
    mock.fire("CHAT_MSG_ADDON", "RaidNight", mock.SECRET, "RAID", "Vexa Nightbloom")
    mock.fire("CHAT_MSG_ADDON", "RaidNight", "Q", "RAID", mock.SECRET)
    mock.fire("ENCOUNTER_START", mock.SECRET, mock.SECRET, 3, 10)
    mock.fire("ENCOUNTER_END", mock.SECRET, mock.SECRET, 3, 10, mock.SECRET)
    mock.fire("ENCOUNTER_START", 501, mock.SECRET, 3, 10)
    mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 1)
    expect(#ns.module("Core.Store").session().pulls).toBe(1)
    noErrors()
  end)

  it("records no ready check when no buffs can be read", function()
    local ns = start({ members = group() })
    mock.fire("READY_CHECK_FINISHED", false)
    expect(ns.module("Core.Store").session()).toBeNil()
    noErrors()
  end)
end)
