local fixtures = require("fixtures")
local mock = require("wow-mock")

local shard = fixtures.link(17064, "Shard of the Scale")

-- The whole addon with the sample plan, as the raid leader, with the shard in the loot window.
---@param initial table?
---@return FeaturesLootDesk
local function start(initial)
  local members = fixtures.members()
  members[1].rank = 2
  local setup = { members = members, loot = { shard } }
  for key, value in pairs(initial or {}) do
    setup[key] = value
  end
  mock.install(setup)
  local ns = mock.loadToc("", "RaidNight")
  ns.module("Features.PlanInUse").importText(ns.module("Core.Codec").pack(fixtures.rawPlan()))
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

  it("refuses with a sentence", function()
    local Desk = start()
    expect(select(2, Desk.start(1))).toBe("That item is not in the last loot.")
    Desk.start(17064)
    expect(select(2, Desk.start(17064))).toBe("A roll for Shard of the Scale is still going.")
    local member = start({ leader = false })
    expect(select(2, member.start(17064))).toBe("Only the raid leader or an assistant starts a roll.")
  end)

  it("stops after two rerolls of a tie", function()
    local Desk = start()
    Desk.start(17064)
    for _ = 1, 3 do
      mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 55 (1-100)")
      mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 55 (1-100)")
      Desk.finishNow()
    end
    expect(Desk.roll).toBeNil()
    expect(#Desk.resultFor(17064).winners).toBe(2)
  end)
end)
