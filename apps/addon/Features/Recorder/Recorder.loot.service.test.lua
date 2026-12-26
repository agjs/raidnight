local fixtures = require("fixtures")
local mock = require("wow-mock")

---@param initial table?
---@return table ns
local function start(initial)
  local members = fixtures.members()
  members[1].rank = 2
  local state = { members = members }
  for key, value in pairs(initial or {}) do
    state[key] = value
  end
  mock.install(state)
  return mock.loadToc("", "RaidNight")
end

describe("recording loot", function()
  it("takes no notice of other chat lines", function()
    local ns = start()
    mock.fire("CHAT_MSG_LOOT", "Vexa Nightbloom waves.")
    expect(ns.module("Core.Store").session()).toBeNil()
    expect(mock.registry.errors).toEqual({})
  end)

  it("writes down who got an epic item", function()
    local ns = start()
    mock.fire("CHAT_MSG_LOOT", "Vexa Nightbloom receives loot: " .. fixtures.link(17064, "Shard of the Scale") .. ".")
    local award = ns.module("Core.Store").session().loot[1]
    expect(award.i).toBe(17064)
    expect(award.how).toBe("looted")
    expect(mock.registry.errors).toEqual({})
  end)
end)
