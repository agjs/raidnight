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
  it("turns a game message format into a pattern", function()
    local pattern, order = Text.formatToPattern("%s rolls %d (%d-%d)")
    expect(Text.matchFormat("Brakk rolls 87 (1-100)", pattern, order)).toEqual({ "Brakk", "87", "1", "100" })
    expect(Text.matchFormat("Brakk waves at you.", pattern, order)).toBeNil()
  end)

  it("follows numbered placeholders, as other languages use them", function()
    local pattern, order = Text.formatToPattern("%2$s wurde von %1$s erbeutet.")
    expect(Text.matchFormat("[Schwert] wurde von Brakk erbeutet.", pattern, order)).toEqual({ "Brakk", "[Schwert]" })
  end)

  it("treats punctuation in a format as plain text", function()
    local pattern, order = Text.formatToPattern("%s receives loot: %s.")
    expect(Text.matchFormat("Brakk receives loot: [A.B+C].", pattern, order)).toEqual({ "Brakk", "[A.B+C]" })
  end)
end)

describe("Text.fillFormat", function()
  it("puts values into a format, and a pattern made from the same format reads them back", function()
    expect(Text.fillFormat("%s rolls %d (%d-%d)", "Brakk", 87, 1, 100)).toBe("Brakk rolls 87 (1-100)")
    local fmt = "%2$s goes to %1$s."
    local text = Text.fillFormat(fmt, "Brakk", "the shard")
    expect(text).toBe("the shard goes to Brakk.")
    expect(Text.matchFormat(text, Text.formatToPattern(fmt))).toEqual({ "Brakk", "the shard" })
  end)
end)
