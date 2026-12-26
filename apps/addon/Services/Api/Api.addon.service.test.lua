local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.group.service.lua",
  "Services/Api/Api.addon.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.sendToGroup", function()
  local function sendWith(result)
    local sent
    ns.withGlobals({
      IsInGroup = function()
        return true
      end,
      IsInRaid = false,
      C_ChatInfo = {
        SendAddonMessage = function()
          return result
        end,
      },
    }, function()
      sent = Api.sendToGroup("RN", "hello")
    end)
    return sent
  end

  it("reads both kinds of answer", function()
    expect(sendWith(true)).toBe(true)
    expect(sendWith(0)).toBe(true)
    expect(sendWith(false)).toBe(false)
    expect(sendWith(3)).toBe(false)
  end)
end)
