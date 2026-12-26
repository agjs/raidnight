local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.group.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.groupChannel", function()
  it("is the raid channel in a raid and the party channel otherwise", function()
    ns.withGlobals({
      IsInRaid = function()
        return true
      end,
    }, function()
      expect(Api.groupChannel()).toBe("RAID")
    end)
    ns.withGlobals({ IsInRaid = false }, function()
      expect(Api.groupChannel()).toBe("PARTY")
    end)
  end)
end)

describe("Api.invite", function()
  it("says no when the client cannot invite", function()
    ns.withGlobals({ C_PartyInfo = false }, function()
      expect(Api.invite("Brakk")).toBe(false)
    end)
  end)
end)
