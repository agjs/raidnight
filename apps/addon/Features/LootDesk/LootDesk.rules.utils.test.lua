local ns = loadAddon({ "Core/Namespace/Namespace.service.lua", "Features/LootDesk/LootDesk.rules.utils.lua" })
local Rules = ns.module("Features.LootDesk.rules")

local drop = { name = "Crown of Frost" }

describe("the desk's rules", function()
  it("does not roll for a held item or one for sale, and says why", function()
    expect(Rules.refusal(drop, { heldFor = "Mendra" })).toBe(
      "Crown of Frost is held for Mendra: it goes to them without a roll."
    )
    expect(Rules.refusal(drop, { price = 500 })).toBe("Crown of Frost is for sale at 500 gold: it is not rolled for.")
    expect(Rules.refusal(drop, { reserved = {} })).toBeNil()
  end)

  it("gives the item to its holder first, else to the single winner", function()
    expect(Rules.receiver({ heldFor = "Mendra" }, { winners = { "Vexa" } })).toBe("Mendra")
    expect(Rules.receiver({}, { winners = { "Vexa" } })).toBe("Vexa")
    expect(Rules.receiver({}, { winners = { "Vexa", "Quill" } })).toBeNil()
    expect(Rules.receiver({}, { winners = {} })).toBeNil()
    expect(Rules.receiver({}, nil)).toBeNil()
  end)

  it("rolls a tie again only so many times", function()
    local tie = { winners = { "Vexa", "Quill" } }
    expect(Rules.rollsAgain(tie, 0, 2)).toBe(true)
    expect(Rules.rollsAgain(tie, 2, 2)).toBe(false)
    expect(Rules.rollsAgain({ winners = { "Vexa" } }, 0, 2)).toBe(false)
  end)
end)
