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
    expect(roll.rolls).toEqual({ { "Vexa", 71, "main" }, { "Quill Greymantle", 50, "main" } })
    local result = Loot.finishRoll(roll)
    expect(result.winners).toEqual({ "Vexa" })
    expect(result.high).toBe(71)
  end)

  it("keeps the first of two rolls when it is the better one, and names the player once in a tie", function()
    local roll = Loot.newRoll(1, "Thing", { "Vexa", "Vexa", "Quill" }, 100)
    Loot.addRoll(roll, "Vexa", 80, 1, 100)
    Loot.addRoll(roll, "Vexa", 80, 1, 100)
    Loot.addRoll(roll, "Quill", 80, 1, 100)
    expect(roll.rolls).toEqual({ { "Vexa", 80, "main" }, { "Quill", 80, "main" } })
    expect(Loot.finishRoll(roll).winners).toEqual({ "Vexa", "Quill" })
    local again = Loot.rerollTie(roll, 130) -- the tie is rolled off with one roll each
    expect(Loot.addRoll(again, "Vexa", 5, 1, 100)).toBe(true)
    expect(select(2, Loot.addRoll(again, "Vexa", 90, 1, 100))).toBe("again")
    local low = Loot.newRoll(1, "Thing", { "Vexa", "Vexa" }, 100)
    Loot.addRoll(low, "Vexa", 60, 1, 100)
    Loot.addRoll(low, "Vexa", 4, 1, 100)
    expect(Loot.finishRoll(low).high).toBe(60)
  end)

  it("takes /roll as main spec and /roll 99 as off spec, and lets any main-spec roll beat any off-spec roll", function()
    local roll = Loot.newRoll(1, "Thing", nil, 100)
    expect(Loot.addRoll(roll, "Odo", 98, 1, 99)).toBe(true)
    expect(Loot.addRoll(roll, "Corvin", 7, 1, 100)).toBe(true)
    expect(Loot.addRoll(roll, "Hilde", 5, 1, 100)).toBe(true)
    expect(select(2, Loot.addRoll(roll, "Odo", 100, 1, 100))).toBe("again") -- one roll: the tier is what it was
    expect(roll.rolls).toEqual({ { "Odo", 98, "off" }, { "Corvin", 7, "main" }, { "Hilde", 5, "main" } })
    expect(Loot.finishRoll(roll)).toEqual({ winners = { "Corvin" }, high = 7, tier = "main" })
  end)

  it("gives the item to the best off-spec roll only when nobody rolled for main spec", function()
    local roll = Loot.newRoll(1, "Thing", nil, 100)
    Loot.addRoll(roll, "Odo", 40, 1, 99)
    Loot.addRoll(roll, "Corvin", 71, 1, 99)
    expect(Loot.finishRoll(roll)).toEqual({ winners = { "Corvin" }, high = 71, tier = "off" })
    expect(Loot.finishRoll(Loot.newRoll(1, "Thing", nil, 100))).toEqual({ winners = {}, high = 0, tier = "main" })
  end)

  it("ties only among the rolls of the winning tier, and rolls the tie off by the number alone", function()
    local roll = Loot.newRoll(1, "Thing", nil, 100)
    Loot.addRoll(roll, "Odo", 60, 1, 99)
    Loot.addRoll(roll, "Corvin", 60, 1, 99)
    Loot.addRoll(roll, "Hilde", 12, 1, 99)
    local result = Loot.finishRoll(roll)
    expect(result.winners).toEqual({ "Odo", "Corvin" })
    expect(result.tier).toBe("off")
    local again = Loot.rerollTie(roll, 130)
    expect(Loot.addRoll(again, "Odo", 9, 1, 100)).toBe(true) -- a plain roll in the roll-off is no main-spec roll
    expect(Loot.addRoll(again, "Corvin", 30, 1, 99)).toBe(true)
    expect(Loot.finishRoll(again)).toEqual({ winners = { "Corvin" }, high = 30, tier = "off" })
    local mixed = Loot.newRoll(1, "Thing", nil, 100)
    Loot.addRoll(mixed, "Odo", 60, 1, 99)
    Loot.addRoll(mixed, "Corvin", 60, 1, 100)
    expect(Loot.finishRoll(mixed).winners).toEqual({ "Corvin" }) -- the same number in another tier is no tie
  end)

  it("ranks a reserver who types /roll 99 like any other reserver", function()
    local roll = Loot.newRoll(1, "Thing", { "Quill", "Vexa" }, 100)
    Loot.addRoll(roll, "Quill", 80, 1, 99)
    Loot.addRoll(roll, "Vexa", 20, 1, 100)
    expect(roll.rolls).toEqual({ { "Quill", 80, "main" }, { "Vexa", 20, "main" } })
    expect(Loot.finishRoll(roll)).toEqual({ winners = { "Quill" }, high = 80, tier = "main" })
  end)

  it("remembers the rolls that did not count, ten at most, and none after the roll is closed", function()
    local roll = Loot.newRoll(1, "Thing", { "Quill" }, 100)
    Loot.addRoll(roll, "Quill", 500, 1, 1000)
    Loot.addRoll(roll, "Brakk", 99, 1, 100)
    Loot.addRoll(roll, "Quill", 50, 1, 100)
    Loot.addRoll(roll, "Quill", 60, 1, 100) -- a second roll, when they have one
    expect(roll.refused).toEqual({
      { name = "Quill", value = 500, low = 1, high = 1000, why = "range" },
      { name = "Brakk", value = 99, low = 1, high = 100, why = "not-allowed" },
      { name = "Quill", value = 60, low = 1, high = 100, why = "again" },
    })
    for i = 1, 20 do
      Loot.addRoll(roll, "Stranger" .. i, 5, 1, 100)
    end
    expect(#roll.refused).toBe(10)
    local closed = Loot.newRoll(1, "Thing", nil, 100)
    Loot.finishRoll(closed)
    Loot.addRoll(closed, "Quill", 5, 2, 100)
    expect(closed.refused).toEqual({})
  end)

  it("reads a row saved before tiers as a main-spec roll", function()
    local roll = Loot.newRoll(1, "Thing", nil, 100)
    roll.rolls = { { "Quill", 40 }, { "Odo", 90, "off" } }
    expect(Loot.finishRoll(roll)).toEqual({ winners = { "Quill" }, high = 40, tier = "main" })
  end)

  it("says how many rolls a name has and how many of them are in, and nothing for a name that may not roll", function()
    local open = Loot.newRoll(1, "Thing", nil, 100)
    expect({ Loot.turns(open, "Quill") }).toEqual({ 1, 0 })
    Loot.addRoll(open, "Quill", 40, 1, 100)
    expect({ Loot.turns(open, "Quill") }).toEqual({ 1, 1 })
    local reserve = Loot.newRoll(1, "Thing", { "Vexa Nightbloom", "Vexa Nightbloom", "Quill" }, 100)
    expect({ Loot.turns(reserve, "Vexa") }).toEqual({ 2, 0 })
    Loot.addRoll(reserve, "Vexa Nightbloom", 40, 1, 100)
    expect({ Loot.turns(reserve, "Vexa Nightbloom") }).toEqual({ 2, 1 })
    expect({ Loot.turns(reserve, "Quill") }).toEqual({ 1, 0 })
    expect(Loot.turns(reserve, "Brakk")).toBeNil()
  end)
end)
