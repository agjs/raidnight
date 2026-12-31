local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Text/Text.colors.constants.lua",
  "Core/Text/Text.colors.constants.lua",
  "Core/Text/Text.utils.lua",
  "Core/Text/Text.names.utils.lua",
  "Core/Text/Text.chat.utils.lua",
  "Core/Text/Text.format.utils.lua",
  "Core/Text/Text.service.lua",
  "Core/Text/Text.names.utils.lua",
  "Core/Text/Text.chat.utils.lua",
  "Core/Text/Text.format.utils.lua",
  "Features/Loot/Loot.constants.lua",
  "Features/Loot/Loot.rolls.utils.lua",
})
local Loot = ns.module("Features.Loot")

describe("Loot rolls", function()
  it("counts only the players who reserved the item", function()
    local roll = Loot.newRoll(17064, "Shard of the Scale", { "Quill Greymantle", "Vexa Nightbloom" }, 100)
    expect(Loot.addRoll(roll, "Quill", 40, 1, 100)).toBe(true)
    expect(select(2, Loot.addRoll(roll, "Brakk", 99, 1, 100))).toBe("not-allowed")
    expect(Loot.addRoll(roll, "Vexa Nightbloom", 71, 1, 100)).toBe(true)
    local result = Loot.finishRoll(roll)
    expect(result.winners).toEqual({ "Vexa Nightbloom" })
    expect(result.high).toBe(71)
    expect(Loot.how(roll)).toBe("reserve")
  end)

  it("counts a player's first roll only, and only 1 to 100", function()
    local roll = Loot.newRoll(1, "Thing", nil, 100)
    expect(Loot.addRoll(roll, "Brakk", 12, 1, 100)).toBe(true)
    expect(select(2, Loot.addRoll(roll, "Brakk", 100, 1, 100))).toBe("again")
    expect(select(2, Loot.addRoll(roll, "Quill", 100, 100, 100))).toBe("range")
    expect(select(2, Loot.addRoll(roll, "Quill", 1000, 1, 1000))).toBe("range")
    expect(Loot.finishRoll(roll).winners).toEqual({ "Brakk" })
    expect(Loot.how(roll)).toBe("roll")
  end)

  it("stops counting once the roll is closed", function()
    local roll = Loot.newRoll(1, "Thing", nil, 100)
    Loot.finishRoll(roll)
    expect(select(2, Loot.addRoll(roll, "Brakk", 12, 1, 100))).toBe("closed")
  end)

  it("reports a tie and rerolls it among the tied players only", function()
    local roll = Loot.newRoll(1, "Thing", { "Quill", "Vexa", "Brakk" }, 100)
    Loot.addRoll(roll, "Quill", 90, 1, 100)
    Loot.addRoll(roll, "Vexa", 90, 1, 100)
    Loot.addRoll(roll, "Brakk", 3, 1, 100)
    local result = Loot.finishRoll(roll)
    expect(#result.winners).toBe(2)
    local again = Loot.rerollTie(roll, 130)
    expect(select(2, Loot.addRoll(again, "Brakk", 100, 1, 100))).toBe("not-allowed")
    expect(Loot.addRoll(again, "Vexa", 2, 1, 100)).toBe(true)
    expect(Loot.how(again)).toBe("reserve")
  end)

  it("is complete once everyone who may roll has rolled, in a reroll too", function()
    local roll = Loot.newRoll(1, "Thing", { "Quill", "Vexa", "Brakk" }, 100)
    Loot.addRoll(roll, "Quill", 90, 1, 100)
    Loot.addRoll(roll, "Quill", 91, 1, 100) -- a second roll
    Loot.addRoll(roll, "Mendra", 92, 1, 100) -- did not reserve it
    Loot.addRoll(roll, "Vexa", 90, 1, 100)
    expect(Loot.isComplete(roll)).toBe(false)
    Loot.addRoll(roll, "Brakk", 3, 1, 100)
    expect(Loot.isComplete(roll)).toBe(true)
    Loot.finishRoll(roll)
    local again = Loot.rerollTie(roll, 130)
    Loot.addRoll(again, "Quill", 5, 1, 100)
    expect(Loot.isComplete(again)).toBe(false)
    Loot.addRoll(again, "Vexa", 6, 1, 100)
    expect(Loot.isComplete(again)).toBe(true)
  end)

  it("is never complete when anyone may roll", function()
    local roll = Loot.newRoll(1, "Thing", nil, 100)
    Loot.addRoll(roll, "Quill", 90, 1, 100)
    expect(Loot.isComplete(roll)).toBe(false)
  end)

  it("has no winner when nobody rolls", function()
    local result = Loot.finishRoll(Loot.newRoll(1, "Thing", nil, 100))
    expect(#result.winners).toBe(0)
  end)

  it("does not guess between two reservers with the same first name", function()
    local roll = Loot.newRoll(1, "Thing", { "Brakk Stonehollow", "Brakk Ironfoot" }, 100)
    expect(select(2, Loot.addRoll(roll, "Brakk", 50, 1, 100))).toBe("not-allowed")
    expect(Loot.addRoll(roll, "Brakk Ironfoot", 50, 1, 100)).toBe(true)
  end)

  it("gives a player who reserved the item twice two rolls, and counts the better one", function()
    local roll = Loot.newRoll(1, "Thing", { "Vexa Nightbloom", "Quill Greymantle", "Vexa Nightbloom" }, 100)
    expect(roll.allowed).toEqual({ "Vexa Nightbloom", "Quill Greymantle" })
    expect(Loot.addRoll(roll, "Vexa", 12, 1, 100)).toBe(true)
    expect(Loot.addRoll(roll, "Quill Greymantle", 50, 1, 100)).toBe(true)
    expect(select(2, Loot.addRoll(roll, "Quill", 99, 1, 100))).toBe("again") -- one reserve, one roll
    expect(Loot.isComplete(roll)).toBe(false) -- Vexa has a roll left
    expect(Loot.addRoll(roll, "Vexa Nightbloom", 71, 1, 100)).toBe(true)
    expect(select(2, Loot.addRoll(roll, "Vexa", 100, 1, 100))).toBe("again")
    expect(Loot.isComplete(roll)).toBe(true)
    expect(roll.rolls).toEqual({ { "Vexa", 71 }, { "Quill Greymantle", 50 } })
    local result = Loot.finishRoll(roll)
    expect(result.winners).toEqual({ "Vexa" })
    expect(result.high).toBe(71)
  end)

  it("keeps the first of two rolls when it is the better one, and names the player once in a tie", function()
    local roll = Loot.newRoll(1, "Thing", { "Vexa", "Vexa", "Quill" }, 100)
    Loot.addRoll(roll, "Vexa", 80, 1, 100)
    Loot.addRoll(roll, "Vexa", 80, 1, 100)
    Loot.addRoll(roll, "Quill", 80, 1, 100)
    expect(roll.rolls).toEqual({ { "Vexa", 80 }, { "Quill", 80 } })
    expect(Loot.finishRoll(roll).winners).toEqual({ "Vexa", "Quill" })
    local again = Loot.rerollTie(roll, 130) -- the tie is rolled off with one roll each
    expect(Loot.addRoll(again, "Vexa", 5, 1, 100)).toBe(true)
    expect(select(2, Loot.addRoll(again, "Vexa", 90, 1, 100))).toBe("again")
    local low = Loot.newRoll(1, "Thing", { "Vexa", "Vexa" }, 100)
    Loot.addRoll(low, "Vexa", 60, 1, 100)
    Loot.addRoll(low, "Vexa", 4, 1, 100)
    expect(Loot.finishRoll(low).high).toBe(60)
  end)
end)
