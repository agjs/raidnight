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

describe("Codec base64", function()
  it("matches the standard test vectors", function()
    local vectors = {
      [""] = "",
      f = "Zg==",
      fo = "Zm8=",
      foo = "Zm9v",
      foob = "Zm9vYg==",
      fooba = "Zm9vYmE=",
      foobar = "Zm9vYmFy",
    }
    for plain, encoded in pairs(vectors) do
      expect(Codec.toBase64(plain)).toBe(encoded)
      expect(Codec.fromBase64(encoded)).toBe(plain)
    end
  end)

  it("round-trips every byte value", function()
    local bytes = {}
    for i = 0, 255 do
      bytes[#bytes + 1] = string.char(i)
    end
    local all = table.concat(bytes)
    expect(Codec.fromBase64(Codec.toBase64(all))).toBe(all)
  end)

  it("refuses text that is not base64", function()
    expect(Codec.fromBase64("Zm9v!A==")).toBeNil()
    expect(Codec.fromBase64("Zm9vY")).toBeNil()
  end)
end)
