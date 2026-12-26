local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.group.service.lua",
  "Services/Api/Api.roster.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.members", function()
  it("leaves out a raid member whose name cannot be read", function()
    ns.withGlobals({
      IsInRaid = function()
        return true
      end,
      GetNumGroupMembers = function()
        return 2
      end,
      GetRaidRosterInfo = function(index)
        if index == 2 then
          return "Mira", 1, 3, 60, "Mage", "MAGE", "Zone", false, true
        end
        return nil
      end,
    }, function()
      expect(Api.members()).toEqual({
        { name = "Mira", class = "MAGE", online = false, dead = true, rank = 1, unit = "raid2", group = 3, index = 2 },
      })
    end)
  end)
end)
