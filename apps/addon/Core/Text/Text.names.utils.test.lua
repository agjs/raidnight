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
  it("folds names so spelling details do not matter", function()
    expect(Text.fold("Kel'Thuzad ")).toBe("kelthuzad")
    expect(Text.fold("Brakk-Stonehollow")).toBe(Text.fold("brakk stonehollow"))
    expect(Text.fold("Zoë")).toBe("zoë")
  end)
end)

describe("Text.sameName", function()
  it("matches a name written in different ways", function()
    expect(Text.sameName("Brakk Stonehollow", "brakk-stonehollow")).toBe(true)
    expect(Text.sameName("Brakk", "Brakk Stonehollow")).toBe(true)
    expect(Text.sameName("Brakk Stonehollow", " brakk ")).toBe(true)
  end)

  it("does not match different characters", function()
    expect(Text.sameName("Brakk", "Brakkus Stonehollow")).toBe(false)
    expect(Text.sameName("Brakk Stonehollow", "Brakk Ironfoot")).toBe(false)
    expect(Text.sameName("Brakk", "Vexa")).toBe(false)
    expect(Text.sameName("", "Brakk")).toBe(false)
    expect(Text.sameName(nil, "Brakk")).toBe(false)
  end)
end)
