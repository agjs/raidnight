-- The plan going from the leader's addon to the raid's.
-- Every scenario ends by checking that the game's error handler saw nothing.
local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local group = scenarios.group
local planText = scenarios.planText
local pastePlan = scenarios.pastePlan
local noErrors = scenarios.noErrors
local printed = scenarios.printed

describe("sharing the plan with the raid", function()
  ---@param change fun(raw: table)?
  ---@return string[]
  local function leaderMessages(change)
    local ns = start({ members = group() })
    pastePlan(ns, planText(ns, change))
    mock.advance(120)
    local messages = {}
    for _, sent in ipairs(mock.registry.sent) do
      expect(sent.prefix).toBe("RaidNight")
      expect(sent.channel).toBe("RAID")
      messages[#messages + 1] = sent.message
    end
    noErrors()
    return messages
  end

  ---@return table
  local function asMember()
    return start({ members = group(), leader = false, name = "Quill Greymantle" })
  end

  ---@param messages string[]
  ---@param sender string
  local function deliver(messages, sender)
    for _, message in ipairs(messages) do
      mock.fire("CHAT_MSG_ADDON", "RaidNight", message, "RAID", sender)
    end
  end

  it("sends the pasted plan to the raid by itself, paced", function()
    local messages = leaderMessages()
    expect(#messages > 1).toBe(true)
  end)

  it("a member's addon takes the plan from the leader", function()
    local messages = leaderMessages()
    local ns = asMember()
    deliver(messages, "Brakk Stonehollow")
    local Current = ns.module("Features.PlanInUse")
    expect(Current.plan.raid.name).toBe("The Barrow Deeps")
    expect(Current.from).toBe("Brakk Stonehollow")
    expect(Current.isMine()).toBe(false)
    expect(printed("received from Brakk Stonehollow")).toBe(true)
    noErrors()
  end)

  it("refuses a plan from someone who is not the leader or an assistant", function()
    local messages = leaderMessages()
    local ns = asMember()
    deliver(messages, "Vexa Nightbloom")
    deliver(messages, "A Stranger")
    expect(ns.module("Features.PlanInUse").plan).toBeNil()
    noErrors()
  end)

  it("ignores another addon's messages and its own echo", function()
    local messages = leaderMessages()
    local ns = asMember()
    for _, message in ipairs(messages) do
      mock.fire("CHAT_MSG_ADDON", "OtherAddon", message, "RAID", "Brakk Stonehollow")
      mock.fire("CHAT_MSG_ADDON", "RaidNight", message, "WHISPER", "Brakk Stonehollow")
      mock.fire("CHAT_MSG_ADDON", "RaidNight", message, "RAID", "Quill Greymantle")
    end
    expect(ns.module("Features.PlanInUse").plan).toBeNil()
    noErrors()
  end)

  it("drops a transfer with a damaged piece", function()
    local messages = leaderMessages()
    local ns = asMember()
    messages[2] = messages[2]:sub(1, -3) .. "zz"
    deliver(messages, "Brakk Stonehollow")
    expect(ns.module("Features.PlanInUse").plan).toBeNil()
    noErrors()
  end)

  it("takes a newer plan for the same raid, and ignores an older one", function()
    local newer = leaderMessages(function(raw)
      raw.made = raw.made + 60
      raw.raid.name = "The Barrow Deeps (updated)"
    end)
    local older = leaderMessages(function(raw)
      raw.made = raw.made - 60
      raw.raid.name = "The Barrow Deeps (old)"
    end)
    local current = leaderMessages()
    local ns = asMember()
    deliver(current, "Brakk Stonehollow")
    deliver(older, "Brakk Stonehollow")
    expect(ns.module("Features.PlanInUse").plan.raid.name).toBe("The Barrow Deeps")
    deliver(newer, "Brakk Stonehollow")
    expect(ns.module("Features.PlanInUse").plan.raid.name).toBe("The Barrow Deeps (updated)")
    noErrors()
  end)

  it("a member never sends a received plan on", function()
    local messages = leaderMessages()
    asMember()
    deliver(messages, "Brakk Stonehollow")
    mock.fire("CHAT_MSG_ADDON", "RaidNight", "Q", "RAID", "Vexa Nightbloom")
    mock.advance(120)
    for _, sent in ipairs(mock.registry.sent) do
      expect(sent.message:sub(1, 2) == "P:").toBe(false)
    end
    noErrors()
  end)

  it("a member who joins asks for the plan, and the leader answers once for many asks", function()
    local member = asMember()
    mock.fire("PLAYER_ENTERING_WORLD", true, false)
    mock.advance(10)
    expect(mock.registry.sent[1].message).toBe("Q")
    expect(member.module("Features.PlanInUse").plan).toBeNil()

    local ns = start({ members = group() })
    pastePlan(ns)
    mock.advance(120)
    local first = #mock.registry.sent
    for _, name in ipairs({ "Quill Greymantle", "Vexa Nightbloom", "Mendra Thornwick" }) do
      mock.fire("CHAT_MSG_ADDON", "RaidNight", "Q", "RAID", name)
    end
    mock.advance(120)
    expect(#mock.registry.sent).toBe(first * 2)
    noErrors()
  end)

  it("uses the game's compression when it works, and members read it", function()
    local ns = start({ members = group(), deflate = true })
    pastePlan(ns)
    mock.advance(120)
    local messages = {}
    for _, sent in ipairs(mock.registry.sent) do
      messages[#messages + 1] = sent.message
    end
    expect(messages[1]:find("RNZ1:", 1, true) ~= nil).toBe(true)
    local member = start({ members = group(), leader = false, name = "Quill Greymantle", deflate = true })
    deliver(messages, "Brakk Stonehollow")
    expect(member.module("Features.PlanInUse").plan.raid.name).toBe("The Barrow Deeps")
    expect(#member.module("Features.PlanInUse").plan.reserves).toBe(2)
    noErrors()
  end)

  it("a member whose client cannot inflate ignores a compressed plan", function()
    local ns = start({ members = group(), deflate = true })
    pastePlan(ns)
    mock.advance(120)
    local messages = {}
    for _, sent in ipairs(mock.registry.sent) do
      messages[#messages + 1] = sent.message
    end
    local member = asMember()
    deliver(messages, "Brakk Stonehollow")
    expect(member.module("Features.PlanInUse").plan).toBeNil()
    noErrors()
  end)

  it("does not restart a share when players keep asking, and answers them once afterwards", function()
    ---@param raw table
    local big = function(raw)
      for i = 1, 60 do
        raw.players[5 + i] = { id = "c-" .. i, n = "Playername" .. i, s = "Longsurname" .. i, c = "MAGE", r = "ranged" }
      end
    end
    local ns = start({ members = group() })
    pastePlan(ns, planText(ns, big))
    mock.advance(10)
    expect(ns.module("Features.Sync").isSharing()).toBe(true)
    -- everyone asks, again and again, while the share is under way
    for _ = 1, 6 do
      for _, name in ipairs({ "Quill Greymantle", "Vexa Nightbloom", "Mendra Thornwick" }) do
        mock.fire("CHAT_MSG_ADDON", "RaidNight", "Q", "RAID", name)
      end
      mock.advance(4)
    end
    mock.advance(120)
    expect(ns.module("Features.Sync").isSharing()).toBe(false)
    -- the pieces of the first share all went out, in order, and then exactly one more share followed
    local firstId = mock.registry.sent[1].message:match("^P:(%w+):")
    local total = tonumber(mock.registry.sent[1].message:match("/(%d+):"))
    local ids, order = {}, {}
    for _, sent in ipairs(mock.registry.sent) do
      local id, piece = sent.message:match("^P:(%w+):(%d+)/")
      order[id] = order[id] or 0
      expect(tonumber(piece)).toBe(order[id] + 1)
      order[id] = tonumber(piece)
      if not ids[id] then
        ids[id] = true
        ids[#ids + 1] = id
      end
    end
    expect(order[firstId]).toBe(total)
    expect(#ids).toBe(2)
    noErrors()
  end)

  it("keeps the pieces in order when the game refuses some for a moment", function()
    local ns = start({ members = group() })
    pastePlan(ns)
    mock.advance(4)
    mock.registry.sent = {}
    mock.state.sendFails = 2
    expect(ns.module("Features.Sync").share()).toBe(true)
    expect(#mock.registry.sent).toBe(0)
    mock.advance(60)
    local messages = {}
    for index, sent in ipairs(mock.registry.sent) do
      expect(tonumber(sent.message:match("^P:%w+:(%d+)/"))).toBe(index)
      messages[index] = sent.message
    end
    expect(#messages).toBe(tonumber(messages[1]:match("/(%d+):")))
    noErrors()
    local member = asMember()
    deliver(messages, "Brakk Stonehollow")
    expect(member.module("Features.PlanInUse").plan.raid.name).toBe("The Barrow Deeps")
    noErrors()
  end)

  it("ignores a request from someone who is not in the group, and repeats from one player", function()
    local ns = start({ members = group() })
    pastePlan(ns)
    mock.advance(120)
    local before = #mock.registry.sent
    mock.fire("CHAT_MSG_ADDON", "RaidNight", "Q", "RAID", "A Stranger")
    mock.advance(120)
    expect(#mock.registry.sent).toBe(before)
    mock.fire("CHAT_MSG_ADDON", "RaidNight", "Q", "RAID", "Vexa Nightbloom")
    mock.advance(120)
    local afterOne = #mock.registry.sent
    expect(afterOne).toBe(before * 2)
    expect(ns.module("Features.Sync").isSharing()).toBe(false)
    noErrors()
  end)

  it("a member who misses a piece asks for the plan again", function()
    local messages = leaderMessages()
    asMember()
    for index, message in ipairs(messages) do
      if index ~= 2 then
        mock.fire("CHAT_MSG_ADDON", "RaidNight", message, "RAID", "Brakk Stonehollow")
      end
    end
    mock.advance(30)
    local asks = 0
    for _, sent in ipairs(mock.registry.sent) do
      if sent.message == "Q" then
        asks = asks + 1
      end
    end
    expect(asks).toBe(1)
    noErrors()
  end)

  it("tries a refused message again, then gives up cleanly", function()
    local ns = start({ members = group(), sendFails = 1 })
    pastePlan(ns)
    mock.advance(120)
    local whole = #mock.registry.sent
    expect(whole > 1).toBe(true)

    mock.state.sendFails = 1000
    mock.registry.sent = {}
    expect(ns.module("Features.Sync").share()).toBe(true)
    mock.advance(120)
    expect(#mock.registry.sent).toBe(0)
    noErrors()
  end)
end)
