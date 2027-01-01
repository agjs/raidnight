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

describe("the loot desk", function()
  it("lists what dropped with what the plan says about it", function()
    local Desk = start()
    expect(Desk.drops).toEqual({ { id = 17064, link = shard, name = "Shard of the Scale" } })
    expect(Desk.info(17064).reserved).toEqual({ "Quill Greymantle", "Vexa Nightbloom" })
    expect(Desk.info(17080).heldFor).toBe("Mendra Thornwick")
    expect(Desk.info(17090).price).toBe(500)
  end)

  it("keeps the boss's drops when a trash mob drops nothing of note", function()
    local Desk = start()
    mock.state.loot = { fixtures.link(5, "Rag") }
    mock.state.quality[5] = 1
    mock.fire("LOOT_OPENED", false, false)
    expect(Desk.drops[1].id).toBe(17064)
  end)

  it("uses up a result once", function()
    local Desk = start()
    Desk.results[17064] = { winners = { "Vexa Nightbloom" }, rolls = {}, how = "roll", t = 0, high = 0 }
    Desk.consume(17064)
    expect(Desk.resultFor(17064)).toBeNil()
  end)
end)

describe("the loot desk after the game starts again", function()
  it("keeps the drops of tonight", function()
    local Desk = start()
    mock.advance(60 * 60)
    Desk.reload()
    expect(#Desk.drops).toBe(1)
  end)

  it("forgets the drops and rolls of another raid night", function()
    local Desk = start()
    Desk.results[17064] = { winners = { "Vexa Nightbloom" }, rolls = {}, how = "roll", t = 0, high = 0 }
    mock.advance(Desk.KEEP_SECONDS + 1)
    Desk.reload()
    expect(Desk.drops).toEqual({})
    expect(Desk.results).toEqual({})
    expect(#Desk.waiting()).toBe(0)
  end)
end)

describe("Desk.waiting", function()
  local blade = fixtures.link(17001, "Plain Blade")

  it("lists the drops nobody has yet: one that was handed out is off the list, and back when it drops again", function()
    local Desk = start({ loot = { shard, blade } })
    expect(#Desk.waiting()).toBe(2)
    mock.fire("CHAT_MSG_LOOT", "Vexa Nightbloom receives loot: " .. shard .. ".")
    expect(#Desk.drops).toBe(2) -- what the loot window held is kept as it was
    expect(#Desk.waiting()).toBe(1)
    expect(Desk.waiting()[1].name).toBe("Plain Blade")
    mock.advance(1)
    mock.fire("LOOT_OPENED", false, false) -- the same two items drop again
    expect(#Desk.waiting()).toBe(2)
    expect(mock.registry.errors).toEqual({})
  end)

  it("lets every saved drop wait after a reload, when it cannot tell what was handed out since", function()
    start()
    mock.fire("CHAT_MSG_LOOT", "Vexa Nightbloom receives loot: " .. shard .. ".")
    local saved = RaidNightDB
    mock.install({ members = fixtures.members() })
    RaidNightDB = saved
    local Desk = mock.loadToc("", "RaidNight").module("Features.LootDesk")
    expect(#Desk.drops).toBe(1)
    expect(#Desk.waiting()).toBe(1)
    expect(mock.registry.errors).toEqual({})
  end)

  it("knows whether a loot window is open", function()
    local Desk = start()
    expect(Desk.lootIsOpen()).toBe(true)
    mock.fire("LOOT_CLOSED")
    expect(Desk.lootIsOpen()).toBe(false)
  end)
end)
