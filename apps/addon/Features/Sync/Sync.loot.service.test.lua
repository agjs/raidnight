local fixtures = require("fixtures")
local mock = require("wow-mock")

local shard = fixtures.link(17064, "Shard of the Scale")
local PREFIX = "RaidNightLoot"

---@param initial table?
---@return table ns
local function start(initial)
  local members = fixtures.members()
  members[1].rank = 2
  local setup = { members = members }
  for key, value in pairs(initial or {}) do
    setup[key] = value
  end
  mock.install(setup)
  local ns = mock.loadToc("", "RaidNight")
  ns.module("Features.PlanInUse").importText(ns.module("Core.Codec").pack(fixtures.rawPlan()))
  return ns
end

-- The lines this addon told the raid's addons about the loot.
---@return string[]
local function told()
  local out = {}
  for _, sent in ipairs(mock.registry.sent) do
    if sent.prefix == PREFIX then
      out[#out + 1] = sent.message
    end
  end
  return out
end

---@return table ns a raid member without lead
local function member()
  return start({ leader = false, name = "Quill Greymantle" })
end

---@param line string
---@param sender string?
---@param channel string?
local function hear(line, sender, channel)
  mock.fire("CHAT_MSG_ADDON", PREFIX, line, channel or "RAID", sender or "Brakk Stonehollow")
end

describe("telling the raid's addons about the loot", function()
  it("says what dropped, that a roll started and how it ended, under a prefix of its own", function()
    local ns = start({ loot = { shard } })
    local Desk = ns.module("Features.LootDesk")
    expect(ns.module("Features.Sync").LOOT_PREFIX).toBe(PREFIX)
    mock.fire("LOOT_OPENED", false, false)
    expect(told()).toEqual({ "D~1~1~17064=Shard of the Scale" })
    Desk.start(17064)
    expect(told()[2]).toBe("S~17064~20~r~Shard of the Scale~")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
    Desk.finishNow()
    expect(told()[3]).toBe("E~17064~main~71~Vexa Nightbloom")
    expect(mock.registry.errors).toEqual({})
  end)

  it("names the tied players in a roll-off, and says when a roll is called off", function()
    local ns = start({ loot = { shard } })
    local Desk = ns.module("Features.LootDesk")
    mock.fire("LOOT_OPENED", false, false)
    Desk.start(17064)
    mock.fire("CHAT_MSG_SYSTEM", "Quill Greymantle rolls 55 (1-100)")
    mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 55 (1-100)")
    local lines = told()
    expect(lines[#lines]).toBe("S~17064~20~r~Shard of the Scale~Quill Greymantle;Vexa Nightbloom")
    Desk.cancelRoll()
    lines = told()
    expect(lines[#lines]).toBe("X~17064")
    expect(mock.registry.errors).toEqual({})
  end)

  it("says nothing as a player without lead, or outside a group", function()
    local ns = start({ leader = false, name = "Quill Greymantle", loot = { shard } })
    mock.fire("LOOT_OPENED", false, false)
    ns.module("Features.LootDesk").start(17064)
    expect(told()).toEqual({})
    start({ members = {}, loot = { shard } })
    mock.fire("LOOT_OPENED", false, false)
    expect(told()).toEqual({})
  end)
end)

describe("hearing about the loot from the leader's addon", function()
  it("shows the leader's drops, roll and result on a member's desk", function()
    local Desk = member().module("Features.LootDesk")
    hear("D~1~1~17064=Shard of the Scale")
    expect(Desk.drops[1].id).toBe(17064)
    hear("S~17064~20~r~Shard of the Scale~")
    expect(Desk.roll.following).toBe("Brakk Stonehollow")
    hear("E~17064~main~71~Vexa Nightbloom")
    expect(Desk.roll).toBeNil()
    expect(Desk.resultFor(17064).winners).toEqual({ "Vexa Nightbloom" })
    hear("S~17064~20~r~Shard of the Scale~")
    hear("X~17064")
    expect(Desk.roll).toBeNil()
    expect(told()).toEqual({}) -- a listener tells nothing on
    expect(mock.registry.said).toEqual({})
    expect(mock.registry.errors).toEqual({})
  end)

  it("puts a loot that came in parts together, and waits for the last part", function()
    local Desk = member().module("Features.LootDesk")
    hear("D~1~2~17064=Shard of the Scale")
    expect(#Desk.drops).toBe(0)
    hear("D~2~2~17001=Plain Blade")
    expect(#Desk.drops).toBe(2)
    hear("D~2~2~5=Rag") -- a last part without its first is a list of its own, and never grows an older one
    expect(#Desk.drops).toBe(2)
  end)

  it("listens to the group's leader and assistants only, and never to itself", function()
    local Desk = member().module("Features.LootDesk")
    hear("S~17064~20~r~Shard of the Scale~", "Vexa Nightbloom")
    hear("S~17064~20~r~Shard of the Scale~", "A Stranger")
    hear("S~17064~20~r~Shard of the Scale~", "Quill Greymantle")
    hear("S~17064~20~r~Shard of the Scale~", "Brakk Stonehollow", "WHISPER")
    hear("S~17064~20~r~Shard of the Scale~", nil, "GUILD")
    expect(Desk.roll).toBeNil()
    mock.fire("CHAT_MSG_ADDON", "RaidNight", "S~17064~20~r~Shard of the Scale~", "RAID", "Brakk Stonehollow")
    expect(Desk.roll).toBeNil()
  end)

  it("drops what does not read as a line about the loot", function()
    local Desk = member().module("Features.LootDesk")
    hear("S~17064~99999~r~Shard~")
    hear("nonsense")
    hear("")
    expect(Desk.roll).toBeNil()
    expect(mock.registry.errors).toEqual({})
  end)
end)
