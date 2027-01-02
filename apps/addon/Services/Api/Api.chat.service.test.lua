local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Text/Text.colors.constants.lua",
  "Core/Text/Text.utils.lua",
  "Core/Text/Text.names.utils.lua",
  "Core/Text/Text.chat.utils.lua",
  "Core/Text/Text.format.utils.lua",
  "Core/Text/Text.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.group.service.lua",
  "Services/Api/Api.chat.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.sayToGroup", function()
  it("says nothing outside a group", function()
    ns.withGlobals({ IsInGroup = false }, function()
      expect(Api.sayToGroup("hello")).toBe(false)
    end)
  end)
end)

describe("Api.chatIsLocked", function()
  ---@param answer function|nil
  ---@return boolean
  local function locked(answer)
    local out
    ns.withGlobals({ C_ChatInfo = { InChatMessagingLockdown = answer } }, function()
      out = Api.chatIsLocked()
    end)
    return out
  end

  it("is what the client says, and never on a client that does not say", function()
    expect(locked(function()
      return true
    end)).toBe(true)
    expect(locked(function()
      return false
    end)).toBe(false)
    expect(locked(nil)).toBe(false)
    ns.withGlobals({ C_ChatInfo = false }, function()
      expect(Api.chatIsLocked()).toBe(false)
    end)
  end)
end)

describe("Api.chatFormats", function()
  it("falls back to English", function()
    ns.withGlobals({ RANDOM_ROLL_RESULT = false }, function()
      expect(Api.chatFormats().roll).toBe("%s rolls %d (%d-%d)")
    end)
  end)
end)

describe("Api.warnGroup", function()
  ---@param lead boolean
  ---@param raid boolean
  ---@return string? channel the channel the line went out on
  local function warn(lead, raid)
    local channel
    local globals = {
      IsInGroup = function()
        return true
      end,
      IsInRaid = function()
        return raid
      end,
      UnitIsGroupLeader = function()
        return lead
      end,
      UnitIsGroupAssistant = false,
      C_ChatInfo = false,
      SendChatMessage = function(_, to)
        channel = to
      end,
    }
    ns.withGlobals(globals, function()
      expect(Api.warnGroup("Roll now.")).toBe(true)
    end)
    return channel
  end

  it("sends a raid warning as the leader of a raid, and a plain line as anyone else or in a party", function()
    expect(warn(true, true)).toBe("RAID_WARNING")
    expect(warn(false, true)).toBe("RAID")
    expect(warn(true, false)).toBe("PARTY")
  end)
end)

describe("Api.roll", function()
  it("rolls from 1 to the number asked for, and says so when the client cannot", function()
    local rolled
    ns.withGlobals({
      RandomRoll = function(low, high)
        rolled = { low, high }
      end,
    }, function()
      expect(Api.roll(99)).toBe(true)
    end)
    expect(rolled).toEqual({ 1, 99 })
    ns.withGlobals({ RandomRoll = false }, function()
      expect(Api.roll(100)).toBe(false)
    end)
  end)
end)

describe("Api.clock", function()
  it("gives the time of day of a moment, and nothing when the client has no clock", function()
    ns.withGlobals({
      date = function(format, at)
        return format .. "@" .. at
      end,
    }, function()
      expect(Api.clock(1700)).toBe("%H:%M@1700")
    end)
    ns.withGlobals({ date = false }, function()
      expect(Api.clock(1700)).toBe("")
    end)
  end)
end)
