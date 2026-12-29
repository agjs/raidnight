local fixtures = require("fixtures")
local mock = require("wow-mock")
local toc = require("toc-files")

local shard = fixtures.link(17064, "Shard of the Scale")
local crown = fixtures.link(17080, "Crown of Frost")

---@return ServicesApi Api
---@return table world
---@return table ns
local function start()
  mock.install({ members = fixtures.members(), masterLooter = true, loot = { shard } })
  local ns = loadAddon(toc({ "Core/", "Services/" }))
  local world = {
    members = {
      { name = "Torvald Ironbrook", group = 1, rank = 2 },
      { name = "Sella Brightwater", group = 1, rank = 0 },
    },
    loot = { { slot = 1, link = shard, quality = 4 }, { slot = 2, link = crown, quality = 4 } },
    buffs = {},
    fights = {
      {
        name = "Chillhowl",
        seconds = 300,
        totals = { dmg = { { "Torvald Ironbrook", 9 } }, heal = {}, taken = {} },
        died = { { "Sella Brightwater", 1 } },
      },
    },
    ahead = 0,
    held = { chat = 0, addon = 0, invites = 0, moves = 0, given = 0 },
  }
  ns.module("Services.Api").pretend(world)
  return ns.module("Services.Api"), world, ns
end

describe("the pretend loot window", function()
  it("lists its own items, with the player as master looter", function()
    local Api, world = start()
    expect(Api.canGiveLoot()).toBe(true)
    expect(Api.lootSlots()).toEqual(world.loot)
    world.loot = {}
    expect(Api.canGiveLoot()).toBe(false)
  end)

  it("hands an item out in the pretend world only, and tells the addon what the game would say", function()
    local Api, world, ns = start()
    local heard
    ns.module("Core.Events").on("CHAT_MSG_LOOT", function(_, text)
      heard = text
    end)
    local function isSella(name)
      return name == "Sella Brightwater"
    end
    expect(Api.giveLoot(2, isSella)).toBe(true)
    expect(heard).toBe("Sella Brightwater receives loot: " .. crown .. ".")
    expect(world.loot).toEqual({ { slot = 1, link = shard, quality = 4 } })
    expect(world.held.given).toBe(1)
    expect(Api.giveLoot(2, isSella)).toBe(false) -- that slot is empty now
    expect(Api.giveLoot(1, function()
      return false
    end)).toBe(false)
    expect(mock.registry.given).toEqual({})
  end)

  it("says which pretend corpse the loot is from, and nothing once the loot is gone", function()
    local Api, world = start()
    expect(Api.lootSource()).toBeNil() -- the test has not named a corpse
    world.corpse = "Test-Corpse-1"
    expect(Api.lootSource()).toBe("Test-Corpse-1")
    world.loot = {}
    expect(Api.lootSource()).toBeNil()
  end)

  it(
    "answers a hand-over as the game does: the loot line, the emptied slot, and the window closing at the end",
    function()
      local Api, _, ns = start()
      local heard = {}
      for _, event in ipairs({ "CHAT_MSG_LOOT", "LOOT_SLOT_CLEARED", "LOOT_CLOSED" }) do
        ns.module("Core.Events").on(event, function(name, first)
          heard[#heard + 1] = name == "LOOT_SLOT_CLEARED" and (name .. " " .. first) or name
        end)
      end
      local function anyone(name)
        return name == "Sella Brightwater"
      end
      expect(Api.giveLoot(2, anyone)).toBe(true)
      expect(heard).toEqual({ "CHAT_MSG_LOOT", "LOOT_SLOT_CLEARED 2" })
      expect(Api.giveLoot(1, anyone)).toBe(true)
      expect(heard).toEqual({
        "CHAT_MSG_LOOT",
        "LOOT_SLOT_CLEARED 2",
        "CHAT_MSG_LOOT",
        "LOOT_SLOT_CLEARED 1",
        "LOOT_CLOSED",
      })
      expect(mock.registry.given).toEqual({})
    end
  )

  it("takes a hand-over and does not carry it out when the bags are full, once", function()
    local Api, world = start()
    world.refuse = true
    local function isSella(name)
      return name == "Sella Brightwater"
    end
    expect(Api.giveLoot(2, isSella)).toBe(true)
    expect(#world.loot).toBe(2)
    expect(world.held.given).toBe(0)
    expect(world.refuse).toBe(false)
    expect(Api.giveLoot(2, isSella)).toBe(true)
    expect(#world.loot).toBe(1)
  end)

  it("gives nobody an item when the test fits two members, as the game", function()
    local Api, world = start()
    expect(Api.giveLoot(2, function()
      return true
    end)).toBe(false)
    expect(#world.loot).toBe(2)
  end)
end)

describe("the pretend meter", function()
  it("holds the fights of the pretend world", function()
    local Api = start()
    expect(Api.meterAvailable()).toBe(true)
    expect(Api.meterSessions()).toEqual({ { id = 1, name = "Chillhowl", seconds = 300 } })
    expect(Api.meterTotals(1, "dmg")).toEqual({ { "Torvald Ironbrook", 9 } })
    expect(Api.meterTotals(2, "dmg")).toBeNil()
    expect(Api.meterDeaths(1)).toEqual({ { "Sella Brightwater", 1 } })
    expect(Api.meterDeaths(2)).toBeNil()
    expect(Api.countsDeathEvents()).toBe(false)
  end)
end)
