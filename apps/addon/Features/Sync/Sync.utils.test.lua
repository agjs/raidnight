local fixtures = require("fixtures")
local mock = require("wow-mock")

mock.install()
local Sync = mock.loadToc("", "RaidNight").module("Features.Sync")

---@param raidId string
---@param made integer
---@return table
local function plan(raidId, made)
  return { raid = { id = raidId }, made = made }
end

describe("the decisions of sharing the plan", function()
  it("reads only its own messages sent to the group", function()
    expect(Sync.isGroupMessage("RaidNight", "Q", "RAID", "Brakk")).toBe(true)
    expect(Sync.isGroupMessage("RaidNight", "Q", "PARTY", "Brakk")).toBe(true)
    expect(Sync.isGroupMessage("RaidNight", "Q", "WHISPER", "Brakk")).toBe(false)
    expect(Sync.isGroupMessage("OtherAddon", "Q", "RAID", "Brakk")).toBe(false)
    expect(Sync.isGroupMessage("RaidNight", nil, "RAID", "Brakk")).toBe(false)
    expect(Sync.isGroupMessage("RaidNight", "Q", "RAID", nil)).toBe(false)
  end)

  it("finds the rank of someone in the group", function()
    local members = fixtures.members()
    members[1].rank = 2
    expect(Sync.rankIn(members, "Brakk Stonehollow")).toBe(2)
    expect(Sync.rankIn(members, "A Stranger")).toBeNil()
  end)

  it("takes a newer plan in place of a received one", function()
    expect(Sync.takes(nil, plan("raid-1", 1), false)).toBe(true)
    expect(Sync.takes(nil, plan("raid-1", 1), true)).toBe(true)
    expect(Sync.takes(plan("raid-1", 2), plan("raid-1", 3), false)).toBe(true)
    expect(Sync.takes(plan("raid-1", 2), plan("raid-1", 2), false)).toBe(false)
    expect(Sync.takes(plan("raid-1", 2), plan("raid-1", 1), false)).toBe(false)
    expect(Sync.takes(plan("raid-1", 2), plan("raid-2", 1), false)).toBe(true)
  end)

  it("never replaces a plan this player pasted, newer or not, same raid or not", function()
    expect(Sync.takes(plan("raid-1", 2), plan("raid-1", 3), true)).toBe(false)
    expect(Sync.takes(plan("raid-1", 2), plan("raid-1", 2), true)).toBe(false)
    expect(Sync.takes(plan("raid-1", 2), plan("raid-2", 3), true)).toBe(false)
  end)

  it("waits out the pause between two shares", function()
    expect(Sync.shareWait(1000, 0)).toBe(Sync.SHARE_SOON_SECONDS)
    expect(Sync.shareWait(1000, 990)).toBe(Sync.MIN_SECONDS_BETWEEN_SHARES - 10)
  end)

  it("counts a player once a minute, and forgets old requests", function()
    local asks = { quill = 100, vexa = 10 }
    expect(Sync.askedRecently(asks, "quill", 120)).toBe(true)
    expect(Sync.askedRecently(asks, "quill", 100 + Sync.ASK_ONCE_PER_SECONDS)).toBe(false)
    expect(Sync.askedRecently(asks, "mendra", 120)).toBe(false)
    Sync.forgetOldAsks(asks, 120)
    expect(asks).toEqual({ quill = 100 })
  end)
end)
