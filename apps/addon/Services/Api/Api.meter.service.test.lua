local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.meter.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.meterTotals", function()
  local asked
  local meter = {
    GetAvailableCombatSessions = function()
      return {}
    end,
    GetCombatSessionFromID = function(_, kind)
      asked = kind
      return { combatSources = { { name = "Mira", totalAmount = 10 }, { name = "Brakk" } } }
    end,
  }

  it("asks for the right kind and keeps only readable rows", function()
    ns.withGlobals({ C_DamageMeter = meter, Enum = false }, function()
      expect(Api.meterTotals(1, "heal")).toEqual({ { "Mira", 10 } })
      expect(asked).toBe(2)
    end)
  end)

  it("takes the client's own number when it lists one", function()
    ns.withGlobals({ C_DamageMeter = meter, Enum = { DamageMeterType = { DamageTaken = 9 } } }, function()
      Api.meterTotals(1, "taken")
      expect(asked).toBe(9)
    end)
  end)
end)

describe("Api.meterDeaths", function()
  local asked
  local sources = { { name = "Mira" }, { name = "Brakk", totalAmount = 40000 }, { name = "Mira" } }
  local meter = {
    GetAvailableCombatSessions = function()
      return {}
    end,
    GetCombatSessionFromID = function(_, kind)
      asked = kind
      return { combatSources = sources }
    end,
  }

  it("reads the meter's deaths list, a row for each death", function()
    ns.withGlobals({ C_DamageMeter = meter, Enum = { DamageMeterType = { Deaths = 9 } } }, function()
      expect(Api.meterDeathsType()).toBe(9)
      expect(Api.meterDeaths(1)).toEqual({ { "Mira", 1 }, { "Brakk", 1 }, { "Mira", 1 } })
      expect(asked).toBe(9)
    end)
  end)

  it("says nobody died with an empty list", function()
    local quiet = { GetAvailableCombatSessions = meter.GetAvailableCombatSessions }
    quiet.GetCombatSessionFromID = function()
      return { combatSources = {} }
    end
    ns.withGlobals({ C_DamageMeter = quiet, Enum = { DamageMeterType = { Deaths = 9 } } }, function()
      expect(Api.meterDeaths(1)).toEqual({})
    end)
  end)

  it("is not there in a client whose meter lists no deaths, and never guesses a number for it", function()
    asked = nil
    ns.withGlobals({ C_DamageMeter = meter, Enum = { DamageMeterType = { DamageDone = 0 } } }, function()
      expect(Api.meterDeathsType()).toBeNil()
      expect(Api.meterDeaths(1)).toBeNil()
    end)
    ns.withGlobals({ C_DamageMeter = meter, Enum = false }, function()
      expect(Api.meterDeaths(1)).toBeNil()
    end)
    expect(asked).toBeNil()
  end)

  it("gives nothing when a name is hidden or the meter fails", function()
    local hidden = { GetAvailableCombatSessions = meter.GetAvailableCombatSessions }
    hidden.GetCombatSessionFromID = function()
      return { combatSources = { { name = "Mira" }, {} } }
    end
    local broken = { GetAvailableCombatSessions = meter.GetAvailableCombatSessions }
    broken.GetCombatSessionFromID = function()
      error("no such session")
    end
    local enum = { DamageMeterType = { Deaths = 9 } }
    ns.withGlobals({ C_DamageMeter = hidden, Enum = enum }, function()
      expect(Api.meterDeaths(1)).toBeNil()
    end)
    ns.withGlobals({ C_DamageMeter = broken, Enum = enum }, function()
      expect(Api.meterDeaths(1)).toBeNil()
    end)
    ns.withGlobals({ C_DamageMeter = false, Enum = enum }, function()
      expect(Api.meterDeaths(1)).toBeNil()
    end)
  end)
end)
