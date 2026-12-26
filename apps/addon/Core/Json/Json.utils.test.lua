local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Json/Json.constants.lua",
  "Core/Json/Json.encode.utils.lua",
  "Core/Json/Json.string.utils.lua",
  "Core/Json/Json.decode.utils.lua",
  "Core/Json/Json.utils.lua",
})
local Json = ns.module("Core.Json")

describe("Json.encode", function()
  it("writes lists, maps, text, numbers and booleans", function()
    expect(Json.encode({ 1, 2, 3 })).toBe("[1,2,3]")
    expect(Json.encode({ b = true, a = "x" })).toBe('{"a":"x","b":true}')
    expect(Json.encode({ n = 1.5, big = 1234567890 })).toBe('{"big":1234567890,"n":1.5}')
  end)

  it("writes whole numbers past two billion exactly", function()
    expect(Json.encode({ 2147483648, 3000000000, 123456789012345, -4000000000, 0 })).toBe(
      "[2147483648,3000000000,123456789012345,-4000000000,0]"
    )
  end)

  it("writes an empty table as an empty list", function()
    expect(Json.encode({})).toBe("[]")
  end)

  it("writes a table with a gap as a map and refuses number keys in a map", function()
    local text, err = Json.encode({ [1] = "a", [3] = "c" })
    expect(text).toBeNil()
    expect(err).toContain("map key")
  end)

  it("escapes quotes, backslashes and control characters", function()
    expect(Json.encode({ 'a"b\\c\nd\1' })).toBe('["a\\"b\\\\c\\nd\\u0001"]')
  end)

  it("keeps UTF-8 text as it is", function()
    expect(Json.encode({ "Zoë" })).toBe('["Zoë"]')
  end)

  it("refuses values JSON cannot hold", function()
    expect(Json.encode({ 0 / 0 })).toBeNil()
    expect(Json.encode({ math.huge })).toBeNil()
    expect(Json.encode({ f = function() end })).toBeNil()
  end)

  it("refuses a table that contains itself", function()
    local loop = {}
    loop.self = loop
    local text, err = Json.encode(loop)
    expect(text).toBeNil()
    expect(err).toContain("deeply")
  end)
end)

describe("Json.decode", function()
  it("reads what encode writes", function()
    local value =
      { v = 1, players = { { n = "Brakk", c = "WARRIOR" }, { n = "Zoë", c = "MAGE" } }, ok = true, r = 0.25 }
    expect(Json.decode(Json.encode(value))).toEqual(value)
  end)

  it("reads spaces, escapes and unicode escapes", function()
    local value = Json.decode(' { "a" : [ 1 , -2.5e1 , "x\\n\\u00e9\\ud83d\\ude00" ] , "b" : false } ')
    expect(value).toEqual({ a = { 1, -25, "x\né😀" }, b = false })
  end)

  it("leaves out keys whose value is null", function()
    expect(Json.decode('{"a":null,"b":1}')).toEqual({ b = 1 })
  end)

  it("gives a reason for bad text instead of raising an error", function()
    for _, bad in ipairs({
      "",
      "nope",
      "[1,2",
      '{"a" 1}',
      '{"a":1,}',
      "[1 2]",
      '["\\x"]',
      '["never ends]',
      "[1] extra",
      '"just text"',
      "12",
      '["\\ud83d"]',
      "[null]",
    }) do
      local value, err = Json.decode(bad)
      expect(value).toBeNil()
      expect(type(err)).toBe("string")
    end
  end)

  it("refuses text that is not a string", function()
    expect(Json.decode(nil)).toBeNil()
    expect(Json.decode(12)).toBeNil()
  end)

  it("refuses nesting that is too deep", function()
    local value, err = Json.decode(string.rep("[", 40) .. string.rep("]", 40))
    expect(value).toBeNil()
    expect(err).toContain("deep")
  end)
end)
