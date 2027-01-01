local mock = require("wow-mock")
local toc = require("toc-files")

---@return table world
local function newWorld()
  local members = {}
  for place, name in ipairs({ "Torvald", "Sella", "Maren", "Corvin", "Hilde", "Odo" }) do
    members[place] = { name = name, class = "MAGE", group = place <= 5 and 1 or 2, rank = place == 1 and 2 or 0 }
  end
  return {
    members = members,
    loot = {},
    buffs = { Sella = { "Well Fed" } },
    fights = {},
    ahead = 0,
    held = { chat = 0, addon = 0, invites = 0, moves = 0, given = 0 },
  }
end

---@return ServicesApi Api
---@return table world
---@return table ns
local function start()
  mock.install({ members = { { name = "Brakk Stonehollow" }, { name = "Mendra Thornwick" } }, leader = true })
  local ns = loadAddon(toc({ "Core/", "Services/" }))
  local Api, world = ns.module("Services.Api"), newWorld()
  Api.pretend(world)
  return Api, world, ns
end

---@param text string
---@return boolean
local function printed(text)
  for _, line in ipairs(mock.registry.printed) do
    if line:find(text, 1, true) then
      return true
    end
  end
  return false
end

describe("the pretend group", function()
  it("lists its members as the game lists a raid", function()
    local Api = start()
    local members = Api.members()
    expect(#members).toBe(6)
    expect(members[1].rank).toBe(2)
    expect(members[6]).toEqual({
      name = "Odo",
      class = "MAGE",
      online = true,
      dead = false,
      rank = 0,
      unit = "raid6",
      group = 2,
      index = 6,
    })
    expect(Api.buffNames("raid2")).toEqual({ "Well Fed" })
    expect(Api.buffNames("raid3")).toEqual({})
    expect(Api.buffNames("player")).toEqual({})
  end)

  it("moves and swaps its own members, tells the addon, and asks the game for nothing", function()
    local Api, world, ns = start()
    local updates = 0
    ns.module("Core.Events").on("GROUP_ROSTER_UPDATE", function()
      updates = updates + 1
    end)
    Api.moveToGroup(6, 1) -- group 1 is full: refused without a word, as the game does
    expect(world.members[6].group).toBe(2)
    Api.moveToGroup(1, 2)
    expect(world.members[1].group).toBe(2)
    Api.swapGroups(1, 2)
    expect(world.members[1].group).toBe(1)
    expect(world.members[2].group).toBe(2)
    expect(updates).toBe(2)
    expect(world.held.moves).toBe(3)
    expect(printed("[Test]|r Torvald moves to group 2.")).toBe(true)
    expect(printed("[Test]|r Torvald and Sella swap groups.")).toBe(true)
    expect(mock.registry.moved).toEqual({})
  end)

  it("keeps chat, addon messages and invites from the game, and shows the chat lines to the player", function()
    local Api, world = start()
    expect(Api.sayToGroup("Corvin sits out.")).toBe(true)
    expect(Api.sayToGroup(string.rep("word ", 80))).toBe(true)
    expect(Api.sendToGroup("RaidNight", "Q")).toBe(true)
    expect(Api.invite("Petra Lindqvist")).toBe(true)
    expect(world.held).toEqual({ chat = 3, addon = 1, invites = 1, moves = 0, given = 0 })
    expect(printed("[Test]|r Raid chat: Corvin sits out.")).toBe(true)
    expect(printed("[Test]|r Invite held back: Petra Lindqvist.")).toBe(true)
    expect(mock.registry.said).toEqual({})
    expect(mock.registry.sent).toEqual({})
    expect(mock.registry.invited).toEqual({})
  end)

  it("runs its own clock ahead of the game's", function()
    local Api, world = start()
    world.ahead = 300
    expect(Api.now()).toBe(mock.now() + 300)
    Api.pretend(nil)
    expect(Api.now()).toBe(mock.now())
  end)
end)
