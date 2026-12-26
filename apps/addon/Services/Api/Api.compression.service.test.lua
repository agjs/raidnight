local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.compression.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.deflateWorks", function()
  it("trusts a compression that shortens and gives the input back", function()
    local original
    ns.withGlobals({
      C_EncodingUtil = {
        CompressString = function(bytes)
          original = bytes
          return "short"
        end,
        DecompressString = function()
          return original
        end,
      },
    }, function()
      expect(Api.deflateWorks()).toBe(true)
    end)
  end)
end)
