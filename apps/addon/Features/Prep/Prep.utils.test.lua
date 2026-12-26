local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Features/Prep/Prep.constants.lua",
  "Features/Prep/Prep.utils.lua",
})
local Prep = ns.module("Features.Prep")

describe("Prep", function()
  it("sees a flask and food among a player's buffs", function()
    expect(Prep.read({ "Mark of the Wild", "Flask of the Titans", "Well Fed" })).toEqual({ flask = true, food = true })
    expect(Prep.read({ "Supreme Power" }).flask).toBe(true)
  end)

  it("sees neither when they are not there", function()
    expect(Prep.read({ "Arcane Intellect", "Power Word: Fortitude" })).toEqual({ flask = false, food = false })
    expect(Prep.read({})).toEqual({ flask = false, food = false })
  end)

  it("skips anything that is not a name", function()
    expect(Prep.read({ false, 12, "Well Fed" }).food).toBe(true)
  end)

  it("lists who is missing what", function()
    local missing = Prep.missing({
      { name = "Brakk", flask = true, food = false },
      { name = "Quill", flask = false, food = true },
    })
    expect(missing.noFlask).toEqual({ "Quill" })
    expect(missing.noFood).toEqual({ "Brakk" })
  end)
end)
