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
  "Services/Api/Api.roster.service.lua",
  "Services/Api/Api.chat.service.lua",
  "Services/Api/Api.addon.service.lua",
  "Services/Api/Api.loot.service.lua",
  "Services/Api/Api.meter.service.lua",
  "Services/Api/Api.tooltip.service.lua",
  "Services/Api/Api.compression.service.lua",
  "Services/Api/Api.diagnose.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.diagnose", function()
  it("lists every check, and marks what the client lacks", function()
    ns.withGlobals({ C_PartyInfo = false, C_DamageMeter = false, C_EncodingUtil = false }, function()
      local checks = Api.diagnose()
      expect(#checks).toBe(14)
      expect(checks[5]).toEqual({ what = "Invites", ok = false })
      expect(checks[11].note).toBe("this client has no damage meter for addons")
    end)
  end)
end)
