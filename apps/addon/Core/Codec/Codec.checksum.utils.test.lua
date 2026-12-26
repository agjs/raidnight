local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Json/Json.constants.lua",
  "Core/Json/Json.encode.utils.lua",
  "Core/Json/Json.string.utils.lua",
  "Core/Json/Json.decode.utils.lua",
  "Core/Json/Json.utils.lua",
  "Core/Codec/Codec.constants.lua",
  "Core/Codec/Codec.base64.utils.lua",
  "Core/Codec/Codec.checksum.utils.lua",
  "Core/Codec/Codec.utils.lua",
})
local Codec = ns.module("Core.Codec")

describe("Codec.checksum", function()
  it("matches known Adler-32 values", function()
    expect(Codec.checksum("")).toBe("00000001")
    expect(Codec.checksum("a")).toBe("00620062")
    expect(Codec.checksum("Wikipedia")).toBe("11e60398")
  end)

  it("stays exact on long text", function()
    -- the expected value is zlib.adler32 of 100,000 times "a"
    expect(Codec.checksum(string.rep("a", 100000))).toBe("79660b4d")
  end)
end)
