local fixtures = require("fixtures")
local FILES = { "Core/Namespace/", "Core/Text/", "Features/Plan/", "Features/LootDesk/LootDesk.rules.utils.lua" }
local ns = loadAddon(require("toc-files")(FILES))
local Rules, Plan = ns.module("Features.LootDesk.rules"), ns.module("Features.Plan")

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

  -- What the desk knows, for nextStep. Every roll counts as made on this corpse unless a test says otherwise.
  local function lookAt(infos, results)
    local look = { skipped = {}, left = {}, unproven = {}, openRolls = true }
    function look.info(id)
      return infos[id]
    end
    function look.result(id)
      return results[id]
    end
    function look.isLeft(id)
      return look.left[id] == true
    end
    function look.isProven(result)
      return not look.unproven[result]
    end
    return look
  end

  it("goes through the loot from the top, giving before it rolls again", function()
    local drops = { { id = 1, name = "Sold" }, { id = 2, name = "Fang" }, { id = 3, name = "Crown" } }
    local infos = { { price = 5 }, { reserved = {} }, { heldFor = "Mendra" } }
    local results = {}
    local look = lookAt(infos, results)
    local function nextStep()
      return (Rules.nextStep(drops, look))
    end
    expect(nextStep()).toEqual({ type = "roll", item = 2 })
    results[2] = { winners = { "Vexa" }, high = 9 }
    expect(nextStep()).toEqual({ type = "give", item = 2 })
    look.skipped[2] = "roll" -- no roll could start by itself, but the leader ran one
    expect(nextStep()).toEqual({ type = "give", item = 2 })
    look.skipped[2] = "give"
    expect(nextStep()).toEqual({ type = "give", item = 3 })
    results[2], look.skipped[2] = { winners = {}, high = 0 }, nil -- nobody rolled
    expect(nextStep()).toEqual({ type = "give", item = 3 })
    look.skipped[3] = "give"
    expect(nextStep()).toBeNil()
  end)

  it("leaves to the leader what it cannot prove, and says what waits", function()
    local drops = { { id = 1, name = "Fang" }, { id = 2, name = "Blade" }, { id = 3, name = "Crown" } }
    local infos = { { reserved = { "Vexa" } }, { reserved = {} }, { heldFor = "Mendra" } }
    local results = { { winners = { "Vexa" }, high = 9 } }
    local look = lookAt(infos, results)
    look.unproven[results[1]] = true -- an earlier roll: not shown to be of this corpse
    look.openRolls = false -- not a boss's loot
    look.left[3] = true -- left to the leader on this corpse
    local step, waits = Rules.nextStep(drops, look)
    expect(step).toBeNil()
    expect(waits).toEqual({ left = true, earlier = "Fang", unplanned = true })
    look.left[1] = true -- neither given nor rolled for again
    results[1] = nil
    expect((Rules.nextStep(drops, look))).toBeNil()
    expect(select(2, Rules.nextStep({}, look))).toEqual({})
  end)

  it("rolls for a reserved item anywhere, and for one outside the plan only where rolls are open", function()
    local drops = { { id = 1, name = "Blade" }, { id = 2, name = "Fang" } }
    local look = lookAt({ { reserved = {} }, { reserved = { "Vexa" } } }, {})
    look.openRolls = false
    expect((Rules.nextStep(drops, look))).toEqual({ type = "roll", item = 2 })
    look.openRolls = true
    expect((Rules.nextStep(drops, look))).toEqual({ type = "roll", item = 1 })
  end)

  it("knows the same loot by the corpse's id, or by the unbroken opening when the game hides the id", function()
    expect(Rules.isSameLoot({ source = "a", token = 1 }, { source = "a", token = 5 })).toBe(true)
    expect(Rules.isSameLoot({ source = "a", token = 1 }, { source = "b", token = 5 })).toBe(false)
    expect(Rules.isSameLoot({ source = "a", token = 3 }, { source = "b", token = 3 })).toBe(false)
    expect(Rules.isSameLoot({ source = "a", token = 3 }, { token = 3 })).toBe(true) -- the id went hidden meanwhile
    expect(Rules.isSameLoot({ token = 3 }, { token = 3 })).toBe(true)
    expect(Rules.isSameLoot({ token = 3 }, { token = 5 })).toBe(false) -- closed and opened again: not known
    expect(Rules.isSameLoot({ source = "a", token = 3 }, { token = 5 })).toBe(false)
    expect(Rules.isSameLoot({ token = 3 }, { source = "a", token = 5 })).toBe(false)
    expect(Rules.isSameLoot({ source = "a", token = 3 }, nil)).toBe(false) -- the loot is closed
    expect(Rules.isSameLoot(nil, { source = "a", token = 3 })).toBe(false) -- a roll from before a reload
  end)

  it("finds the one member a name means, and refuses a name that fits two or nobody", function()
    local members = fixtures.members()
    expect(Rules.memberNamed(members, "Vexa")).toBe("Vexa Nightbloom")
    expect(Rules.memberNamed(members, "vexa nightbloom")).toBe("Vexa Nightbloom")
    expect(Rules.memberNamed(members, "A Stranger")).toBeNil()
    members[5] = { name = "Vexa Duskfall" }
    expect(Rules.memberNamed(members, "Vexa")).toBeNil()
    expect(Rules.memberNamed(members, "Vexa Duskfall")).toBe("Vexa Duskfall")
  end)

  it("accepts as candidate only the receiver, by whatever name the game shows them", function()
    local members = fixtures.members()
    local isVexa = Rules.candidateTest(members, "Vexa Nightbloom")
    expect(isVexa("Vexa Nightbloom")).toBe(true)
    expect(isVexa("Vexa")).toBe(true)
    expect(isVexa("Quill")).toBe(false)
    expect(Rules.candidateTest(members, "A Stranger")).toBeNil()
    members[5] = { name = "Vexa Duskfall" }
    isVexa = Rules.candidateTest(members, "Vexa Nightbloom")
    expect(isVexa("Vexa")).toBe(false) -- which Vexa the game means cannot be told
    expect(isVexa("Vexa Duskfall")).toBe(false)
    expect(isVexa("Vexa Nightbloom")).toBe(true)
    expect(Rules.candidateTest(members, "Vexa")).toBeNil()
  end)

  it("calls loot a boss's only shortly after a boss of the plan died", function()
    local index = Plan.index(Plan.read(fixtures.rawPlan()))
    local session = { pulls = { { e = 501, name = "Chillhowl", t = 100, d = 50, kill = true } } }
    expect(Rules.isBossLoot(session, index, 150, 300)).toBe(true)
    expect(Rules.isBossLoot(session, index, 450, 300)).toBe(true)
    expect(Rules.isBossLoot(session, index, 451, 300)).toBe(false)
    expect(Rules.isBossLoot(session, nil, 150, 300)).toBe(false) -- no plan
    expect(Rules.isBossLoot(nil, index, 150, 300)).toBe(false) -- nothing recorded
    expect(Rules.isBossLoot({ pulls = {} }, index, 150, 300)).toBe(false)
    session.pulls[1].kill = false -- a wipe
    expect(Rules.isBossLoot(session, index, 150, 300)).toBe(false)
    session.pulls[1] = { e = 9, name = "A Stranger", t = 100, d = 50, kill = true } -- not in the plan
    expect(Rules.isBossLoot(session, index, 150, 300)).toBe(false)
    session.pulls[2] = { e = 501, name = "Chillhowl", t = 200 } -- a fight that is still going
    expect(Rules.isBossLoot(session, index, 250, 300)).toBe(false)
  end)
end)
