local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Json/Json.constants.lua",
  "Core/Json/Json.encode.utils.lua",
  "Core/Json/Json.string.utils.lua",
  "Core/Json/Json.decode.utils.lua",
  "Core/Json/Json.utils.lua",
})
local Json = ns.module("Core.Json")

describe("Json.readString", function()
  it("reads up to the closing quote", function()
    local value, pos = Json.readString('a\\/b\\u20ac" rest', 1)
    expect(value).toBe("a/b€")
    expect(pos).toBe(12)
  end)

  it("says what is wrong with a string", function()
    for text, reason in pairs({
      ['["\\x"]'] = "found a bad escape at character 3",
      ['["\\u12"]'] = "found a bad \\u escape at character 3",
      ['["\\ud83d"]'] = "found half a surrogate pair at character 3",
      ['["\\ude00"]'] = "found half a surrogate pair at character 3",
      ['["a\nb"]'] = "found a control character inside text at character 4",
      ['["never'] = "found text that never ends at character 3",
    }) do
      expect(select(2, Json.decode(text))).toBe(reason)
    end
  end)
end)
