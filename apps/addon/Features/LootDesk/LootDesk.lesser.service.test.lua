local fixtures = require("fixtures")
local mock = require("wow-mock")

local shard = fixtures.link(17064, "Shard of the Scale")
local ring = fixtures.link(18001, "Band of the Deep")
local cloak = fixtures.link(18002, "Mossy Cloak")

-- The whole addon with the sample plan, as the raid leader and master looter, with an epic, a rare and an uncommon
-- item in the loot window.
---@param initial table?
---@param before fun(ns: table)? runs before the loot opens
---@return FeaturesLootDesk
---@return table ns
local function start(initial, before)
  local members = fixtures.members()
  members[1].rank = 2
  local setup = {
    members = members,
    loot = { shard, ring, cloak },
    masterLooter = true,
    quality = { [18001] = 3, [18002] = 2 },
  }
  for key, value in pairs(initial or {}) do
    setup[key] = value
  end
  mock.install(setup)
  local ns = mock.loadToc("", "RaidNight")
  ns.module("Features.PlanInUse").importText(ns.module("Core.Codec").pack(fixtures.rawPlan()))
  if before then
    before(ns)
  end
  mock.fire("LOOT_OPENED", false, false)
  return ns.module("Features.LootDesk"), ns
end

---@param Desk FeaturesLootDesk
---@return integer[]
local function lesserIds(Desk)
  local out = {}
  for index, drop in ipairs(Desk.lesser()) do
    out[index] = drop.id
  end
  return out
end

describe("the blue and green items nobody reserved", function()
  it("are listed apart from the drops that are rolled for, and only for the master looter", function()
    local Desk = start()
    expect(lesserIds(Desk)).toEqual({ 18001, 18002 })
    expect(Desk.lesser()[1].quality).toBe(3)
    expect(#Desk.drops).toBe(1)
    expect(Desk.lesserMode()).toBe("ask")
    expect(lesserIds((start({ masterLooter = false })))).toEqual({})
    expect(mock.registry.errors).toEqual({})
  end)

  it("go to the raid member the leader picks, or to the leader", function()
    local Desk = start()
    expect(Desk.giveTo(18001, "Vexa Nightbloom")).toBe(true)
    expect(Desk.giveToMe(18002)).toBe(true)
    expect(mock.registry.given).toEqual({
      { link = ring, to = "Vexa Nightbloom" },
      { link = cloak, to = "Brakk Stonehollow" },
    })
  end)

  it("say why when an item cannot be given", function()
    local Desk = start()
    expect(select(2, Desk.giveTo(18001, "Nobody Here"))).toBe(
      "Nobody Here is not one player of this raid. Hand the item out in the game's own loot window."
    )
    expect(select(2, Desk.giveTo(555, "Vexa Nightbloom"))).toBe("That item is no longer in the loot window.")
    expect(mock.registry.given).toEqual({})
  end)

  it("all go to the leader with one click, and what did not go is said", function()
    local Desk = start()
    local count, problem = Desk.giveLesserToMe()
    expect(problem).toBeNil()
    expect(count).toBe(2)
    expect(#mock.registry.given).toBe(2)
    expect(mock.registry.given[1].to).toBe("Brakk Stonehollow")
    Desk = start({ candidates = {} })
    count, problem = Desk.giveLesserToMe()
    expect(count).toBe(0)
    expect(problem).toContain("cannot be given that item right now")
  end)

  it("go to the leader as soon as the loot opens, with the setting To me", function()
    start(nil, function(ns)
      ns.module("Core.Store").set("lesser", "me")
    end)
    expect(mock.registry.given).toEqual({
      { link = ring, to = "Brakk Stonehollow" },
      { link = cloak, to = "Brakk Stonehollow" },
    })
    expect(mock.registry.errors).toEqual({})
  end)

  it("are rolled for like the rest with the setting Roll, and listed nowhere else", function()
    local Desk = start(nil, function(ns)
      ns.module("Core.Store").set("lesser", "roll")
    end)
    expect(Desk.lesserMode()).toBe("roll")
    expect(lesserIds(Desk)).toEqual({})
    expect(#Desk.drops).toBe(3)
    expect(mock.registry.given).toEqual({})
  end)

  it("are written down as given, for a while after the click and for that player only", function()
    local Desk, ns = start()
    Desk.giveTo(18001, "Vexa Nightbloom")
    expect(Desk.givenByClick(18001, "Vexa Nightbloom")).toBe(true)
    expect(Desk.givenByClick(18001, "Quill Greymantle")).toBe(false)
    expect(Desk.givenByClick(18002, "Vexa Nightbloom")).toBe(false)
    mock.fire("CHAT_MSG_LOOT", "Vexa Nightbloom receives loot: " .. ring .. ".")
    local loot = ns.module("Core.Store").session().loot
    expect(#loot).toBe(1)
    expect(loot[1].i).toBe(18001)
    expect(loot[1].how).toBe("given")
    mock.advance(Desk.GIVEN_SECONDS + 1)
    expect(Desk.givenByClick(18001, "Vexa Nightbloom")).toBe(false)
    expect(mock.registry.errors).toEqual({})
  end)
end)
