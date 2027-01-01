local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Loot = ns.module("UI.Views"), ns.module("Features.Loot")

describe("Views.rollRows", function()
  ---@param roll table
  ---@param overrides table?
  ---@return table[] rows
  local function rows(roll, overrides)
    return Views.rollRows(views.context(ns, overrides), roll)
  end

  local function kinds(blocks)
    local out = {}
    for _, block in ipairs(blocks) do
      out[#out + 1] = block.kind .. (block.kind == "tier" and (":" .. block.text) or "")
    end
    return out
  end

  local function open()
    local roll = Loot.newRoll(17064, "Shard of the Scale", nil, 100)
    roll.ends = 130
    return roll
  end

  it("says how long the roll runs, as words and as the share of the bar", function()
    local roll = open()
    local timer = rows(roll, { now = 115, rollSeconds = 30 })[1]
    expect(timer.kind).toBe("timer")
    expect(timer.text).toBe("Rolling \194\183 15 s left \194\183 /roll for main spec, /roll 99 for off spec")
    expect(timer.share).toBe(0.5)
    expect(rows(roll, { now = 500, rollSeconds = 30 })[1].share).toBe(0)
    expect(rows(roll, { now = 500, rollSeconds = 30 })[1].text).toContain("0 s left")
  end)

  it("tells a player without lead whether their own roll is in", function()
    local roll = open()
    local ctx = { now = 115, canLead = false, me = "Quill" }
    expect(rows(roll, ctx)[1].text).toContain("you have not rolled")
    Loot.addRoll(roll, "Quill", 40, 1, 100)
    expect(rows(roll, ctx)[1].text).toContain("you rolled 40")
  end)

  it("ranks the main-spec rolls, the highest first, and marks the one who leads", function()
    local roll = open()
    Loot.addRoll(roll, "Quill Greymantle", 40, 1, 100)
    Loot.addRoll(roll, "Vexa Nightbloom", 71, 1, 100)
    local out = rows(roll, { me = "Quill" })
    expect(kinds(out)).toEqual({ "timer", "tier:Main spec", "rank", "rank" })
    expect(out[3]).toEqual({
      kind = "rank",
      place = "1",
      tile = "ROGUE",
      parts = { { text = "Vexa", class = "ROGUE" } },
      pills = { { text = "Leading", look = "gold" } },
      value = "71",
      share = 0.71,
      lead = true,
    })
    expect(out[4].place).toBe("2")
    expect(out[4].pills).toEqual({ { text = "You", look = "gold" } })
    expect(out[4].mine).toBe(true)
    expect(out[4].lead).toBeNil()
  end)

  it("marks nobody as leading while the two highest share a number", function()
    local roll = open()
    Loot.addRoll(roll, "Quill", 71, 1, 100)
    Loot.addRoll(roll, "Vexa", 71, 1, 100)
    local out = rows(roll)
    expect(out[3].lead).toBeNil()
    expect(out[4].lead).toBeNil()
  end)

  it("puts off-spec rolls in their own tier, unranked and dimmed while anyone rolled main spec", function()
    local roll = open()
    Loot.addRoll(roll, "Brakk", 97, 1, 99)
    local alone = rows(roll)
    expect(kinds(alone)).toEqual({ "timer", "tier:Off spec", "rank" })
    expect(alone[2].note).toBe("counts only when nobody rolls main spec")
    expect(alone[3].place).toBe("1")
    expect(alone[3].lead).toBe(true)
    Loot.addRoll(roll, "Quill", 12, 1, 100)
    local both = rows(roll)
    expect(kinds(both)).toEqual({ "timer", "tier:Main spec", "rank", "tier:Off spec", "rank" })
    expect(both[5].place).toBe("\226\128\147")
    expect(both[5].dim).toBe(true)
    expect(both[5].lead).toBeNil()
  end)

  it("shows a reserve roll as who rolled and who is still to roll, with how many rolls are in", function()
    local roll = Loot.newRoll(17064, "Shard", { "Vexa Nightbloom", "Vexa Nightbloom", "Quill Greymantle" }, 100)
    roll.ends = 130
    Loot.addRoll(roll, "Vexa Nightbloom", 60, 1, 100)
    local out = rows(roll, { now = 110 })
    expect(out[1].text).toBe("Rolling \194\183 20 s left \194\183 1 of 3 rolls are in")
    expect(kinds(out)).toEqual({ "timer", "tier:Reserved it", "rank", "tier:Still to roll", "rank" })
    expect(out[3].pills).toEqual({ { text = "\195\1512" }, { text = "Leading", look = "gold" } })
    expect(out[3].note).toBe("1 of 2 rolls")
    expect(out[5].value).toBe("...")
    expect(out[5].share).toBe(0)
    expect(out[5].parts[1].text).toBe("Quill")
    roll.rerolls = 1
    expect(rows(roll)[2].text).toBe("Tied")
  end)

  it("tells the rolls that did not count in one line, three at most, and counts the rest", function()
    local roll = Loot.newRoll(17064, "Shard", { "Vexa Nightbloom" }, 100)
    Loot.addRoll(roll, "Vexa Nightbloom", 60, 1, 100)
    Loot.addRoll(roll, "Vexa Nightbloom", 80, 1, 100)
    Loot.addRoll(roll, "Brakk Stonehollow", 99, 1, 100)
    Loot.addRoll(roll, "Quill", 500, 1, 1000)
    local out = rows(roll)
    local line = out[#out]
    expect(line.kind).toBe("line")
    expect(line.parts[1]).toEqual({ text = "Not counted", tone = "red" })
    expect(line.parts[2].text).toBe(
      " \194\183 Vexa rolled again \194\183 Brakk did not reserve it \194\183 Quill rolled 1 to 1000"
    )
    Loot.addRoll(roll, "Mendra", 5, 1, 100)
    Loot.addRoll(roll, "Hollow", 5, 1, 100)
    out = rows(roll)
    expect(out[#out].parts[2].text).toContain("Quill rolled 1 to 1000 \194\183 2 more")
  end)
end)

describe("Views.wonHow and Views.runnersUp", function()
  it("names the tier, or the reserve roll", function()
    expect(Views.wonHow({ winners = {}, high = 1 })).toBe("main spec")
    expect(Views.wonHow({ winners = {}, high = 1, tier = "off" })).toBe("off spec")
    expect(Views.wonHow({ winners = {}, high = 1, tier = "main", how = "reserve" })).toBe("reserve roll")
  end)

  it("tells who came after the winner, three of a tier at most, and nothing when nobody else rolled", function()
    local rolls = {
      { "Vexa Nightbloom", 92, "main" },
      { "Hilde", 71, "main" },
      { "Sella", 38, "main" },
      { "Odo", 20, "main" },
      { "Pim", 3, "main" },
      { "Maren", 97, "off" },
    }
    expect(Views.runnersUp({ winners = { "Vexa Nightbloom" }, high = 92, tier = "main", rolls = rolls })).toBe(
      "Then Hilde 71, Sella 38, Odo 20 \194\183 off spec: Maren 97"
    )
    local off = { { "Maren", 97, "off" }, { "Quill", 12, "off" } }
    expect(Views.runnersUp({ winners = { "Maren" }, high = 97, tier = "off", rolls = off })).toBe("Then Quill 12")
    expect(Views.runnersUp({ winners = { "Maren" }, high = 97, tier = "off", rolls = { off[1] } })).toBeNil()
    expect(Views.runnersUp({ winners = { "Maren" }, high = 97 })).toBeNil()
  end)
end)
