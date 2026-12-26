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
