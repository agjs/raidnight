local fixtures = require("fixtures")
local mock = require("wow-mock")

local shard = fixtures.link(17064, "Shard of the Scale")

-- The whole addon with the sample plan, as the raid leader, with the shard in the loot window.
---@param initial table?
---@param raw table? another plan than the sample
---@return FeaturesLootDesk
local function start(initial, raw)
  local members = fixtures.members()
  members[1].rank = 2
  local setup = { members = members, loot = { shard } }
  for key, value in pairs(initial or {}) do
    setup[key] = value
  end
  mock.install(setup)
  local ns = mock.loadToc("", "RaidNight")
  ns.module("Features.PlanInUse").importText(ns.module("Core.Codec").pack(raw or fixtures.rawPlan()))
  mock.fire("LOOT_OPENED", false, false)
  return ns.module("Features.LootDesk")
end

describe("a roll at the loot desk", function()
  it("counts the reservers' rolls and records the winner when the time is up", function()
    local Desk = start()
    expect(Desk.start(17064)).toBe(true)
    mock.fire("CHAT_MSG_SYSTEM", "Brakk Stonehollow rolls 99 (1-100)")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    mock.advance(21)
    expect(Desk.roll).toBeNil()
    expect(Desk.resultFor(17064).winners).toEqual({ "Vexa Nightbloom" })
    expect(Desk.resultFor(17064).how).toBe("reserve")
    expect(mock.registry.errors).toEqual({})
  end)

  it("ends the moment every reserver has rolled, and a reroll once every tied player has", function()
    local Desk = start()
    Desk.start(17064)
    mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 55 (1-100)")
    expect(Desk.roll.rerolls).toBe(0)
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 55 (1-100)")
    expect(Desk.roll.rerolls).toBe(1)
    mock.advance(15)
    mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 9 (1-100)")
    mock.advance(4)
    expect(Desk.roll.rerolls).toBe(1)
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 3 (1-100)")
    expect(Desk.roll).toBeNil()
    expect(Desk.resultFor(17064).winners).toEqual({ "Quill Greymantle" })
    local said = #mock.registry.said
    mock.advance(30) -- the timers of the ended rolls do nothing
    expect(#mock.registry.said).toBe(said)
    expect(mock.registry.errors).toEqual({})
  end)

  it("lets a player with two reserves on the item roll twice, and tells the raid so", function()
    local raw = fixtures.rawPlan()
    raw.reserves[1].x = { 4 } -- Vexa reserved the shard twice
    local Desk = start(nil, raw)
    expect(Desk.info(17064).reserved).toEqual({ "Quill Greymantle", "Vexa Nightbloom", "Vexa Nightbloom" })
    Desk.start(17064)
    expect(mock.registry.said[#mock.registry.said].text).toContain(
      "is reserved by Quill Greymantle and Vexa Nightbloom x2. Those players: /roll now, once for each reserve."
    )
    mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 60 (1-100)")
    mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 100 (1-100)") -- one reserve: the second does not count
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 12 (1-100)")
    expect(Desk.roll.open).toBe(true) -- Vexa has a roll left
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    expect(Desk.roll).toBeNil()
    expect(Desk.resultFor(17064).winners).toEqual({ "Vexa Nightbloom" })
    expect(Desk.resultFor(17064).high).toBe(71)
    expect(#Desk.resultFor(17064).rolls).toBe(2)
    expect(mock.registry.errors).toEqual({})
  end)

  it("starts a roll with a raid warning, with a line in raid chat when told so, and with neither when quiet", function()
    local Desk = start()
    Desk.start(17064)
    expect(mock.registry.said[1].channel).toBe("RAID_WARNING")
    expect(mock.registry.said[1].text).toContain("is reserved by Quill Greymantle and Vexa Nightbloom")
    Desk.finishNow()
    expect(mock.registry.said[2].channel).toBe("RAID") -- the result is no warning
    RaidNightDB.settings.rollWarning = false
    Desk.start(17064)
    expect(mock.registry.said[3].channel).toBe("RAID")
    Desk.finishNow()
    RaidNightDB.settings.rollWarning, RaidNightDB.settings.announce = true, false
    local said = #mock.registry.said
    Desk.start(17064)
    Desk.finishNow()
    expect(#mock.registry.said).toBe(said)
  end)

  it("warns in raid chat instead when the player may not send a raid warning", function()
    local Desk = start({ leader = false, assistant = false })
    expect(Desk.start(17064)).toBe(false)
    local party = start({ raid = false })
    party.start(17064)
    expect(mock.registry.said[1].channel).toBe("PARTY")
  end)

  it("gives a reroll its full time when the first roll ended early", function()
    local Desk = start()
    Desk.start(17064)
    mock.advance(15)
    mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 55 (1-100)")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 55 (1-100)")
    mock.advance(19)
    expect(Desk.roll.rerolls).toBe(1)
    mock.advance(2)
    expect(Desk.roll).toBeNil()
  end)

  it("refuses with a sentence", function()
    local Desk = start()
    expect(select(2, Desk.start(1))).toBe("That item is not in the last loot.")
    Desk.start(17064)
    expect(select(2, Desk.start(17064))).toBe("A roll for Shard of the Scale is still going.")
    local member = start({ leader = false })
    expect(select(2, member.start(17064))).toBe("Only the raid leader or an assistant starts a roll.")
  end)

  it("counts only the raid's members when anyone may roll, each under the name the raid knows", function()
    local blade = fixtures.link(17001, "Plain Blade")
    local Desk = start({ loot = { blade } })
    Desk.start(17001)
    mock.fire("CHAT_MSG_SYSTEM", "A Stranger rolls 100 (1-100)") -- stands nearby, not in the raid
    mock.fire("CHAT_MSG_SYSTEM", "Quill rolls 40 (1-100)")
    mock.advance(21)
    expect(Desk.resultFor(17001).winners).toEqual({ "Quill Greymantle" })
    expect(#Desk.resultFor(17001).rolls).toBe(1)
  end)

  it(
    "ranks a main-spec roll over an off-spec roll, tells the raid how to roll, and keeps what did not count",
    function()
      local blade = fixtures.link(17001, "Plain Blade")
      local Desk = start({ loot = { blade } })
      Desk.start(17001)
      expect(mock.registry.said[#mock.registry.said].text).toContain(
        "has no reserves. Anyone who can use it: /roll for main spec, /roll 99 for off spec."
      )
      mock.fire("CHAT_MSG_SYSTEM", "A Stranger rolls 100 (1-100)") -- stands nearby, not in the raid
      mock.fire("CHAT_MSG_SYSTEM", "Vexa rolls 300 (1-1000)")
      mock.fire("CHAT_MSG_SYSTEM", "Quill rolls 98 (1-99)")
      expect(Desk.roll.refused).toEqual({
        { name = "A Stranger", value = 100, low = 1, high = 100, why = "not-allowed" },
        { name = "Vexa Nightbloom", value = 300, low = 1, high = 1000, why = "range" },
      })
      mock.advance(21)
      expect(Desk.resultFor(17001).winners).toEqual({ "Quill Greymantle" })
      expect(Desk.resultFor(17001).tier).toBe("off")
      expect(mock.registry.said[#mock.registry.said].text).toContain("Quill Greymantle wins")
      expect(mock.registry.said[#mock.registry.said].text).toContain("with 98 (off spec).")
      Desk.start(17001)
      mock.fire("CHAT_MSG_SYSTEM", "Quill rolls 98 (1-99)")
      mock.fire("CHAT_MSG_SYSTEM", "Brakk rolls 3 (1-100)")
      mock.advance(21)
      expect(Desk.resultFor(17001).winners).toEqual({ "Brakk Stonehollow" })
      expect(Desk.resultFor(17001).tier).toBe("main")
      expect(Desk.resultFor(17001).rolls).toEqual({
        { "Quill Greymantle", 98, "off" },
        { "Brakk Stonehollow", 3, "main" },
      })
      expect(mock.registry.errors).toEqual({})
    end
  )

  it("remembers which loot a roll was started on, in memory only", function()
    local Desk = start()
    Desk.start(17064)
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    Desk.finishNow()
    local result = assert(Desk.resultFor(17064))
    expect(type(Desk.rolledOn(result).token)).toBe("number")
    expect(Desk.rolledOn({ winners = { "Vexa Nightbloom" }, high = 71 })).toBeNil()
  end)

  it("stops after two rerolls of a tie", function()
    local Desk = start()
    Desk.start(17064)
    for _ = 1, 3 do
      mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 55 (1-100)")
      mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 55 (1-100)")
    end
    expect(Desk.roll).toBeNil()
    expect(#Desk.resultFor(17064).winners).toBe(2)
  end)

  it("knows when a roll ends by itself, and is called off by the leader without a winner", function()
    local Desk = start()
    expect(select(2, Desk.cancelRoll())).toBe("No roll of yours is going.")
    Desk.start(17064)
    expect(Desk.roll.ends - Desk.roll.t).toBe(20)
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    expect(Desk.cancelRoll()).toBe(true)
    expect(Desk.roll).toBeNil()
    expect(Desk.resultFor(17064)).toBeNil()
    local last = mock.registry.said[#mock.registry.said]
    expect(last.text).toContain("is cancelled.")
    mock.advance(30)
    expect(Desk.resultFor(17064)).toBeNil() -- the time that was running ends nothing any more
    expect(Desk.start(17064)).toBe(true)
    expect(mock.registry.errors).toEqual({})
  end)
end)
