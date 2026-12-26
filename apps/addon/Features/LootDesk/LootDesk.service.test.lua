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
