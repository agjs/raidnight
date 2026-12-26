local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Json/Json.constants.lua",
  "Core/Json/Json.encode.utils.lua",
  "Core/Json/Json.string.utils.lua",
  "Core/Json/Json.decode.utils.lua",
  "Core/Json/Json.utils.lua",
})
local Json = ns.module("Core.Json")

describe("Json.readValue", function()
  it("returns the value and where reading goes on", function()
    local value, pos = Json.readValue("  false,", 1, 1)
    expect(value).toBe(false)
    expect(pos).toBe(8)
    expect(Json.skipSpace(" \t\r\n x", 1)).toBe(6)
  end)

  it("says what is wrong and where", function()
    for text, reason in pairs({
      ["[null]"] = "found null inside a list at character 6",
      ["[1 2]"] = "found a missing comma in a list at character 4",
      ['{"a" 1}'] = "found a missing colon at character 6",
      ["{1}"] = "found a map key that is not text at character 2",
      ['{"a":1 2}'] = "found a missing comma in a map at character 8",
      ["[x]"] = "found something that is not a value at character 2",
    }) do
      expect(select(2, Json.decode(text))).toBe(reason)
    end
  end)
end)
