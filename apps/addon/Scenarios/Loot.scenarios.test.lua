-- Handing out loot: rolls, awards, what survives a reload, and the reserves on item tooltips.
-- Every scenario ends by checking that the game's error handler saw nothing.
local fixtures = require("fixtures")
local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local group = scenarios.group
local pastePlan = scenarios.pastePlan
local noErrors = scenarios.noErrors
local said = scenarios.said
local night = scenarios.night
local shard = scenarios.shard

describe("a raid night as the leader", function()
  it("runs a reserve roll, counts only those who reserved, and records the award", function()
    local ns = night()
    mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
    mock.advance(300)
    mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 1)
    mock.state.loot = { shard }
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    mock.click("Start the roll")
    expect(said("is reserved by Quill Greymantle and Vexa Nightbloom")).toBe(true)

    mock.fire("CHAT_MSG_SYSTEM", "Brakk Stonehollow rolls 100 (1-100)") -- did not reserve it
    mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 40 (1-100)")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 99 (1-100)") -- a second roll
    mock.advance(21)
    expect(said("Vexa Nightbloom wins")).toBe(true)
    expect(said("with 71")).toBe(true)

    mock.fire("CHAT_MSG_LOOT", "Vexa Nightbloom receives loot: " .. shard .. ".")
    local session = ns.module("Core.Store").session()
    expect(#session.loot).toBe(1)
    expect(session.loot[1].how).toBe("reserve")
    expect(#session.loot[1].rolls).toBe(2)
    expect(session.loot[1].e).toBe(501)
    noErrors()
  end)

  it("rerolls a tie among the tied players", function()
    local ns = night()
    mock.state.loot = { shard }
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    mock.click("Start the roll")
    mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 55 (1-100)")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 55 (1-100)")
    expect(said("tied on 55")).toBe(true)
    mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 9 (1-100)")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 3 (1-100)")
    expect(ns.module("Features.LootDesk").receiver(17064)).toBe("Quill Greymantle")
    noErrors()
  end)

  it("hands the item to the winner as master looter", function()
    local ns = night()
    mock.state.loot = { shard }
    mock.state.masterLooter = true
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    mock.click("Start the roll")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    mock.click("End the roll")
    mock.click("Give to Vexa")
    expect(mock.registry.given).toEqual({ { link = shard, to = "Vexa Nightbloom" } })
    noErrors()
  end)

  it("gives a held item to its player without a roll", function()
    local ns = night()
    local crown = fixtures.link(17080, "Crown of Frost")
    mock.state.loot = { crown }
    mock.state.masterLooter = true
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    expect(mock.hasButton("Start the roll")).toBe(false)
    mock.click("Give to Mendra")
    mock.fire("CHAT_MSG_LOOT", "Mendra Thornwick receives loot: " .. crown .. ".")
    expect(ns.module("Core.Store").session().loot[1].how).toBe("held")
    noErrors()
  end)

  it("rolls again for a second copy of an item instead of reusing the first result", function()
    local ns = night()
    mock.state.loot = { shard }
    mock.state.masterLooter = true
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    mock.click("Start the roll")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    mock.click("End the roll")
    mock.fire("CHAT_MSG_LOOT", "Vexa Nightbloom receives loot: " .. shard .. ".")
    -- the copy that was handed out is off the list, and its roll is used up
    expect(ns.module("Features.LootDesk").receiver(17064)).toBeNil()
    mock.advance(1) -- the window redraws a moment after a change
    expect(mock.hasButton("Start the roll")).toBe(false)
    -- the same item drops again: nobody has won this copy
    mock.fire("LOOT_OPENED", false, false)
    mock.advance(1)
    expect(mock.hasButton("Give to")).toBe(false)
    expect(mock.hasButton("Start the roll")).toBe(true)
    noErrors()
  end)

  it("forgets a finished roll when the next boss drops other items", function()
    local ns = night()
    mock.state.loot = { shard }
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    mock.click("Start the roll")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    mock.click("End the roll")
    mock.state.loot = { fixtures.link(17070, "Fang of the Deep") }
    mock.fire("LOOT_OPENED", false, false)
    expect(ns.module("Features.LootDesk").resultFor(17064)).toBeNil()
    noErrors()
  end)

  it("keeps the drops and a finished roll across a reload", function()
    local ns = night()
    mock.state.loot = { shard }
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    mock.click("Start the roll")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    mock.click("End the roll")
    local saved = RaidNightDB
    mock.install({ members = group() })
    RaidNightDB = saved
    local again = mock.loadToc("", "RaidNight")
    expect(again.module("Features.LootDesk").receiver(17064)).toBe("Vexa Nightbloom")
    mock.fire("CHAT_MSG_LOOT", "Vexa Nightbloom receives loot: " .. shard .. ".")
    expect(again.module("Core.Store").session().loot[1].how).toBe("reserve")
    noErrors()
  end)

  it("shows a fresh drop the client has not loaded yet", function()
    local ns = night()
    mock.state.uncached = true
    mock.state.loot = { fixtures.link(99001, "Unknown Epic") }
    mock.fire("LOOT_OPENED", false, false)
    expect(ns.module("Features.LootDesk").drops[1].id).toBe(99001)
    mock.fire("CHAT_MSG_LOOT", "Quill Greymantle receives loot: " .. fixtures.link(99002, "Another Epic") .. ".")
    expect(ns.module("Core.Store").session().loot[1].i).toBe(99002)
    noErrors()
  end)

  it("announces a roll with many reservers in one short line that still says to roll", function()
    local members = group()
    local ns = start({ members = members })
    local raw = fixtures.rawPlan()
    raw.reserves[1].p = {}
    for i = 1, 30 do
      raw.players[5 + i] = { n = "Playername" .. i, s = "Longsurname" .. i, c = "MAGE", r = "ranged" }
      raw.reserves[1].p[i] = 5 + i
    end
    pastePlan(ns, ns.module("Core.Codec").pack(raw))
    mock.state.loot = { shard }
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    mock.click("Start the roll")
    expect(#mock.registry.said).toBe(1)
    expect(said("is reserved by 30 players. Those players: /roll now.")).toBe(true)
    noErrors()
  end)

  it("stays quiet in raid chat when asked to", function()
    local ns = night()
    SlashCmdList.RAIDNIGHT("quiet")
    mock.state.loot = { shard }
    mock.fire("LOOT_OPENED", false, false)
    ns.module("UI.Window").show("loot")
    mock.click("Start the roll")
    mock.advance(21)
    expect(#mock.registry.said).toBe(0)
    noErrors()
  end)

  it("does not record grey and green drops nobody reserved", function()
    local ns = night()
    mock.state.quality[5] = 2
    mock.fire("CHAT_MSG_LOOT", "Quill Greymantle receives loot: " .. fixtures.link(5, "Wool Cloth") .. ".")
    expect(ns.module("Core.Store").session()).toBeNil()
    noErrors()
  end)
end)

describe("item tooltips", function()
  it("say who reserved an item and who it is held for", function()
    local ns = start({ members = group() })
    pastePlan(ns)
    local Tooltip, Current = ns.module("Features.Tooltip"), ns.module("Features.PlanInUse")
    expect(Tooltip.lines(Current.plan, Current.index, 17064)[1][1]).toBe(
      "Raid Night: reserved by Quill Greymantle and Vexa Nightbloom"
    )
    expect(Tooltip.lines(Current.plan, Current.index, 17080)[1][1]).toBe("Raid Night: held for Mendra Thornwick")
    expect(#Tooltip.lines(Current.plan, Current.index, 1)).toBe(0)
    expect(#Tooltip.lines(nil, nil, 17064)).toBe(0)
  end)
end)
