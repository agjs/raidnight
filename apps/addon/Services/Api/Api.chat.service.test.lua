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

describe("Api.chatFormats", function()
  it("falls back to English", function()
    ns.withGlobals({ RANDOM_ROLL_RESULT = false }, function()
      expect(Api.chatFormats().roll).toBe("%s rolls %d (%d-%d)")
    end)
  end)
end)
