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

---@param initial table?
---@return FeaturesLootDesk
local function won(initial)
  local Desk = start(initial)
  Desk.start(17064)
  mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
  Desk.finishNow()
  return Desk
end

describe("handing out loot", function()
  it("gives the item to the winner", function()
    expect(won({ masterLooter = true }).give(17064)).toBe(true)
    expect(mock.registry.given).toEqual({ { link = shard, to = "Vexa Nightbloom" } })
  end)

  it("says what to do when it cannot", function()
    expect(select(2, start().give(17064))).toBe("Nobody has won that item yet.")
    expect(select(2, won().give(17064))).toBe(
      "Open the loot as master looter to hand it out, or trade it to Vexa Nightbloom."
    )
    local Desk = won({ masterLooter = true })
    mock.state.loot = { fixtures.link(5, "Rag") }
    expect(select(2, Desk.give(17064))).toBe("That item is no longer in the loot window.")
  end)

  it(
    "knows a hand-over went through when the game empties its slot, and doubts it when the loot closes first",
    function()
      local Desk = won({ masterLooter = true })
      Desk.give(17064)
      mock.fire("LOOT_SLOT_CLEARED", 2) -- another slot
      expect((Desk.checkGiven())).toBe("waiting")
      mock.fire("LOOT_SLOT_CLEARED", 1)
      expect(Desk.checkGiven()).toBeNil()
      expect(Desk.resultFor(17064)).toBeNil() -- the roll is used up

      Desk = won({ masterLooter = true })
      Desk.give(17064)
      local itemId, at = Desk.closeGiven()
      expect(itemId).toBe(17064)
      expect(type(assert(at).token)).toBe("number")
      expect(Desk.closeGiven()).toBeNil() -- nothing is in doubt twice
    end
  )

  it("gives nothing to a winner who is not one player of the raid", function()
    local Desk = won({ masterLooter = true })
    table.remove(mock.state.members, 4) -- Vexa left
    expect(select(2, Desk.give(17064))).toBe(
      "Vexa Nightbloom is not one player of this raid. Hand the item out in the game's own loot window."
    )
    expect(mock.registry.given).toEqual({})
  end)

  it("says beforehand why the winner cannot be given the item, and nothing when they can or nobody won", function()
    expect(start().whyNotGive(17064)).toBeNil()
    expect(won({ masterLooter = true }).whyNotGive(17064)).toBeNil()
    expect(won().whyNotGive(17064)).toBe(
      "Open the loot as master looter to hand it out, or trade it to Vexa Nightbloom."
    )
    local Desk = won({ masterLooter = true })
    mock.state.candidates = { "Brakk Stonehollow" } -- the game does not offer Vexa: too far away
    expect(Desk.whyNotGive(17064)).toBe(
      "Vexa Nightbloom cannot be given that item right now. They may be too far away."
    )
    expect(mock.registry.given).toEqual({})
  end)
end)
