local mock = require("wow-mock")
local toc = require("toc-files")

---@param members table[]
---@return table world
local function newWorld(members)
  return {
    members = members,
    loot = {},
    buffs = {},
    fights = {},
    ahead = 0,
    held = { chat = 0, addon = 0, invites = 0, moves = 0, given = 0 },
  }
end

---@return ServicesApi
local function start()
  mock.install({ members = {}, leader = false })
  local ns = loadAddon(toc({ "Core/", "Services/" }))
  return ns.module("Services.Api")
end

describe("Api.pretend", function()
  it("answers from the pretend world, and gives the game back afterwards", function()
    local Api = start()
    expect(Api.inRaid()).toBe(false)
    expect(Api.pretending()).toBe(false)
    Api.pretend(newWorld({ { name = "Torvald Ironbrook", group = 1, rank = 2 } }))
    expect(Api.pretending()).toBe(true)
    expect(Api.inRaid()).toBe(true)
    expect(Api.groupChannel()).toBe("RAID")
    expect(Api.canLead()).toBe(true)
    expect(#Api.members()).toBe(1)
    Api.pretend(nil)
    expect(Api.pretending()).toBe(false)
    expect(Api.inRaid()).toBe(false)
    expect(Api.canLead()).toBe(false)
    expect(#Api.members()).toBe(0)
  end)

  it("puts one world in place of another without losing the game's own functions", function()
    local Api = start()
    local real = Api.members
    Api.pretend(newWorld({ { name = "Torvald Ironbrook", group = 1, rank = 2 } }))
    Api.pretend(newWorld({}))
    expect(#Api.members()).toBe(0)
    Api.pretend(nil)
    expect(Api.members).toBe(real)
  end)

  it("still asks the game itself whether the player is in a group or in a fight", function()
    local Api = start()
    Api.pretend(newWorld({ { name = "Torvald Ironbrook", group = 1, rank = 2 } }))
    expect(Api.inGroup()).toBe(true)
    expect(Api.inRealGroup()).toBe(false)
    expect(Api.inRealCombat()).toBe(false)
    mock.state.members = { { name = "Brakk Stonehollow" } }
    mock.state.combat = true
    expect(Api.inRealGroup()).toBe(true)
    expect(Api.inRealCombat()).toBe(true)
    expect(Api.inCombat()).toBe(false)
  end)

  it("answers every Api function that would act on the game", function()
    local ns = loadAddon(toc({ "Core/", "Services/" }))
    local answers = ns.module("Services.Api.Pretend").answers
    for _, name in ipairs({ "sayToGroup", "sendToGroup", "invite", "moveToGroup", "swapGroups", "giveLoot" }) do
      expect(type(answers[name])).toBe("function")
      expect(type(ns.module("Services.Api")[name])).toBe("function")
    end
  end)
end)
