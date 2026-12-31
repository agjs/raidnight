local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Text/Text.colors.constants.lua",
  "Core/Text/Text.utils.lua",
  "Core/Text/Text.names.utils.lua",
  "Core/Text/Text.chat.utils.lua",
  "Core/Text/Text.format.utils.lua",
  "Core/Text/Text.service.lua",
})
local Text = ns.module("Core.Text")

describe("Text", function()
  it("joins names the way a person would", function()
    expect(Text.list({})).toBe("")
    expect(Text.list({ "a" })).toBe("a")
    expect(Text.list({ "a", "b" })).toBe("a and b")
    expect(Text.list({ "a", "b", "c" })).toBe("a, b and c")
  end)

  it("names an entry once, with how often it is in the list", function()
    local different, times = Text.tally({ "Vexa", "Quill", "Vexa" })
    expect(different).toEqual({ "Vexa", "Quill" })
    expect(times).toEqual({ Vexa = 2, Quill = 1 })
    expect(Text.counted({ "Vexa", "Quill", "Vexa" })).toEqual({ "Vexa x2", "Quill" })
    expect(Text.counted({ "Vexa", "Quill" })).toEqual({ "Vexa", "Quill" })
    expect(Text.counted({})).toEqual({})
  end)

  it("counts with the right word", function()
    expect(Text.plural(1, "player")).toBe("1 player")
    expect(Text.plural(3, "player")).toBe("3 players")
    expect(Text.plural(2, "boss", "bosses")).toBe("2 bosses")
  end)

  it("removes color codes to give the visible text", function()
    expect(Text.plain(Text.color("brass", "Raid Night"))).toBe("Raid Night")
  end)
end)

describe("Text.trim", function()
  it("removes the space around a text and keeps the space inside it", function()
    expect(Text.trim("  Brakk Stonehollow \n")).toBe("Brakk Stonehollow")
  end)
end)
