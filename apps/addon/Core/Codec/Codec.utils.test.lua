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

describe("Codec.pack and unpack", function()
  local plan = { v = 1, kind = "plan", raid = { id = "r1", name = "The Barrow Deeps" }, players = { { n = "Zoë" } } }

  it("round-trips a table", function()
    local text = Codec.pack(plan)
    expect(text:sub(1, 4)).toBe("RN1:")
    expect(Codec.unpack(text)).toEqual(plan)
  end)

  it("gives the same text for the same data", function()
    expect(Codec.pack({ b = 1, a = 2 })).toBe(Codec.pack({ a = 2, b = 1 }))
  end)

  it("ignores spaces and line breaks added by copying", function()
    local text = Codec.pack(plan)
    local wrapped = "  " .. text:sub(1, 20) .. "\n" .. text:sub(21, 40) .. " \r\n" .. text:sub(41) .. "\n"
    expect(Codec.unpack(wrapped)).toEqual(plan)
  end)

  it("refuses text that was cut short", function()
    local text = Codec.pack(plan)
    local value, err = Codec.unpack(text:sub(1, #text - 8))
    expect(value).toBeNil()
    expect(err).toContain("incomplete")
  end)

  it("refuses text with one changed character", function()
    local text = Codec.pack(plan)
    local at = #text - 10
    local swapped = text:sub(at, at) == "A" and "B" or "A"
    local value = Codec.unpack(text:sub(1, at - 1) .. swapped .. text:sub(at + 1))
    expect(value).toBeNil()
  end)

  it("says so when the text is something else, empty, or from a newer version", function()
    expect(select(2, Codec.unpack("hello there"))).toContain("not text from Raid Night")
    expect(select(2, Codec.unpack("   "))).toContain("nothing to read")
    expect(select(2, Codec.unpack(nil))).toContain("nothing to read")
    expect(select(2, Codec.unpack("RN2:00000001:Zm9v"))).toContain("newer")
    expect(select(2, Codec.unpack(string.rep("A", Codec.MAX_LENGTH + 1)))).toContain("too long")
  end)

  it("refuses a value that is not a table inside a valid envelope", function()
    local json = '"text"'
    local text = "RN1:" .. Codec.checksum(json) .. ":" .. Codec.toBase64(json)
    expect(Codec.unpack(text)).toBeNil()
  end)
end)

describe("Codec with deflate", function()
  -- a stand-in for the game's deflate: reversible, and shorter for the repetitive text used here
  local function deflate(bytes)
    return (bytes:gsub("aaaaaaaaaa", "\1"))
  end
  local function inflate(bytes)
    return (bytes:gsub("\1", "aaaaaaaaaa"))
  end
  local value = { v = 1, text = string.rep("a", 400) }

  it("packs shorter and reads back the same", function()
    local packed, plain = Codec.pack(value, deflate), Codec.pack(value)
    expect(packed:sub(1, 5)).toBe("RNZ1:")
    expect(#packed < #plain).toBe(true)
    expect(Codec.unpack(packed, inflate)).toEqual(value)
  end)

  it("stays plain when deflate fails or does not make it shorter", function()
    expect(Codec.pack(value, function()
      return nil
    end):sub(1, 4)).toBe("RN1:")
    expect(Codec.pack({ v = 1 }, function(bytes)
      return bytes .. "longer"
    end):sub(1, 4)).toBe("RN1:")
  end)

  it("says so when this client cannot inflate", function()
    expect(select(2, Codec.unpack(Codec.pack(value, deflate)))).toContain("cannot read")
  end)

  it("refuses text that inflates to something else, to nothing, or to far too much", function()
    local packed = Codec.pack(value, deflate)
    expect(Codec.unpack(packed, function(bytes)
      return bytes
    end)).toBeNil()
    expect(Codec.unpack(packed, function()
      return nil
    end)).toBeNil()
    expect(Codec.unpack(packed, function()
      return string.rep("x", Codec.MAX_JSON + 1)
    end)).toBeNil()
  end)
end)
