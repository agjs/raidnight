local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Json/Json.constants.lua",
  "Core/Json/Json.encode.utils.lua",
  "Core/Json/Json.string.utils.lua",
  "Core/Json/Json.decode.utils.lua",
  "Core/Json/Json.utils.lua",
})
local Json = ns.module("Core.Json")

describe("Json.writeValue", function()
  it("appends the pieces of a value's text", function()
    local out = {}
    Json.writeValue({ a = { true } }, 1, out)
    expect(table.concat(out)).toBe('{"a":[true]}')
  end)

  it("raises an error for a value JSON cannot hold", function()
    local ok, err = pcall(Json.writeValue, print, 1, {})
    expect(ok).toBe(false)
    expect(err).toContain("cannot write a function")
  end)
end)
