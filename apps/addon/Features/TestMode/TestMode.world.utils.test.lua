local fixtures = require("fixtures")
local toc = require("toc-files")
local ns = loadAddon(toc({
  "Core/Namespace/",
  "Core/Text/",
  "Features/Plan/",
  "Features/TestMode/TestMode.c",
  "Features/TestMode/TestMode.w",
}))
local TestMode, World, Plan =
  ns.module("Features.TestMode"), ns.module("Features.TestMode.World"), ns.module("Features.Plan")

---@param members table[]
---@return string[]
local function names(members)
  local out = {}
  for i = 1, #members do
    out[i] = members[i].name
  end
  return out
end

describe("the plan of a test", function()
  it("is the sample when nothing is loaded, read like any plan", function()
    local plan, sample = World.plan(nil)
    expect(sample).toBe(true)
    expect(plan.raid.name).toBe("The Sunken Vault (sample)")
    expect(#plan.players).toBe(12)
    expect(#plan.bosses).toBe(3)
    for number = 1, 3 do
      expect(#plan.bosses[number]["in"]).toBe(10)
      expect(Plan.groups(plan, number)).toBeTruthy()
    end
    expect(#plan.reserves).toBe(3)
    expect(#plan.holds).toBe(1)
  end)

  it("is a copy of the loaded plan under the test's own raid id, and the loaded plan is not touched", function()
    local loaded = Plan.read(fixtures.rawPlan())
    local plan, sample = World.plan(loaded)
    expect(sample).toBe(false)
    expect(plan.raid.id).toBe(TestMode.RAID_ID)
    expect(loaded.raid.id).toBe("raid-1")
    expect(plan.players).toEqual(loaded.players)
    expect(plan.players ~= loaded.players).toBe(true)
  end)
end)

describe("the pretend raid", function()
  local plan = World.plan(nil)
  local index = Plan.index(plan)

  it("has the plan's players but the last two of the first boss, led by the player as a guest", function()
    local world = World.build(plan, index, "Agjs Tester")
    expect(#world.members).toBe(11)
    expect(world.members[1]).toEqual({ name = "Agjs Tester", group = 3, rank = 2 })
    expect(names(world.waiting)).toEqual({ "Petra Lindqvist", "Garrick Vole" })
    expect(world.members[2].class).toBe("WARRIOR")
    expect(world.buffs["Torvald Ironbrook"]).toEqual({ "Well Fed" })
  end)

  it("makes the player the leader in their own place when the plan has them", function()
    local world = World.build(plan, index, "Garrick Vole")
    expect(#world.members).toBe(10)
    expect(world.members[8]).toEqual({ name = "Garrick Vole", class = "SHAMAN", group = 1, rank = 2 })
    expect(world.members[1].rank).toBe(0)
    expect(names(world.waiting)).toEqual({ "Bram Tallow", "Petra Lindqvist" })
  end)

  it("never has a group of more than five, and never more than the raid holds", function()
    local raw = fixtures.rawPlan()
    for i = 6, 60 do
      raw.players[i] = { n = "Player" .. i, s = "Surname", c = "MAGE" }
    end
    local big = Plan.read(raw)
    local world = World.build(big, Plan.index(big), "Nobody Here")
    local size = {}
    for _, member in ipairs(world.members) do
      size[member.group] = (size[member.group] or 0) + 1
      expect(member.group >= 1 and member.group <= 8).toBe(true)
    end
    for _, count in pairs(size) do
      expect(count <= 5).toBe(true)
    end
    expect(#world.members).toBe(38)
    World.join(world)
    expect(#world.members).toBe(40)
  end)

  it("lets the waiting players join in the first group with room", function()
    local world = World.build(plan, index, "Agjs Tester")
    expect(World.join(world)).toEqual({ "Petra Lindqvist", "Garrick Vole" })
    expect(#world.members).toBe(13)
    expect(#world.waiting).toBe(0)
    expect(world.members[12].group).toBe(1)
    expect(World.join(world)).toEqual({})
  end)
end)

describe("a boss of the pretend raid", function()
  local plan = World.plan(nil)
  local index = Plan.index(plan)

  it("drops a reserved item, the held one, the one for sale and one nobody reserved", function()
    local slots = World.drops(plan, 1)
    expect(#slots).toBe(4)
    expect(slots[1]).toEqual({ slot = 1, link = World.link(990101, "Warden's Keyring"), quality = 4 })
    expect(slots[2].link).toContain("Ulmoth's Lantern")
    expect(slots[3].link).toContain("Vault Pearl")
    expect(slots[4].link).toContain("Test item nobody reserved")
    expect(World.drops(plan, 2)[1].link).toContain("Choirmaster's Baton")
    expect(World.drops(plan, 4)[1].link).toContain("Warden's Keyring")
  end)

  it("drops only the unreserved item when the plan names no items", function()
    local raw = fixtures.rawPlan()
    raw.reserves, raw.holds, raw.sales = {}, {}, {}
    expect(#World.drops(Plan.read(raw), 1)).toBe(1)
  end)

  it("gives the meter damage for all but the healers, and healing for those", function()
    local world = World.build(plan, index, "Agjs Tester")
    local fight = World.fight(plan, index, world.members, "Warden of the Stair", 300, true)
    expect(fight.name).toBe("Warden of the Stair")
    expect(#fight.totals.dmg).toBe(9)
    expect(#fight.totals.heal).toBe(2)
    expect(#fight.totals.taken).toBe(11)
    expect(fight.totals.heal[1][1]).toBe("Sella Brightwater")
  end)

  it("kills the last two players at a kill, and everyone at a wipe, one of them twice", function()
    local world = World.build(plan, index, "Agjs Tester")
    local size = #world.members
    local kill = World.fight(plan, index, world.members, "Warden of the Stair", 300, true)
    expect(kill.died).toEqual({ { world.members[size - 1].name, 1 }, { world.members[size].name, 1 } })
    local wipe = World.fight(plan, index, world.members, "Warden of the Stair", 150, false)
    expect(#wipe.died).toBe(size + 1)
    expect(wipe.died[size + 1]).toEqual({ world.members[2].name, 1 })
    expect(World.deaths({ { name = "Alone" } }, true)).toEqual({ { "Alone", 1 } })
    expect(World.deaths({ { name = "Alone" } }, false)).toEqual({ { "Alone", 1 } })
  end)
end)

describe("the rolls of the pretend raid", function()
  local members =
    { { name = "Corvin Ashgrove" }, { name = "Hilde Stormrest" }, { name = "Odo Fennick" }, { name = "Bram Tallow" } }
  local function always(low)
    return low
  end

  it("come from the reservers who are there, and one player who did not reserve", function()
    local roll = { allowed = { "Hilde Stormrest", "Odo Fennick", "Petra Lindqvist" } }
    local rollers, outsider = World.rollers(roll, members)
    expect(rollers).toEqual({ "Hilde Stormrest", "Odo Fennick" })
    expect(outsider).toBe("Corvin Ashgrove")
  end)

  it("come from three players when anyone may roll", function()
    local rollers, outsider = World.rollers({}, members)
    expect(rollers).toEqual({ "Corvin Ashgrove", "Hilde Stormrest", "Odo Fennick" })
    expect(outsider).toBeNil()
  end)

  it("are all different, unless a tie is asked for", function()
    local rolls = World.rolls({ "one", "two", "three" }, false, always)
    expect(rolls).toEqual({ { name = "one", value = 1 }, { name = "two", value = 2 }, { name = "three", value = 3 } })
    local tied = World.rolls({ "one", "two", "three" }, true, always)
    expect(tied[1].value).toBe(95)
    expect(tied[2].value).toBe(95)
    expect(tied[3].value).toBe(3)
    expect(World.rolls({ "one" }, true, always)[1].value).toBe(1)
    -- when anyone may roll, the last of three rolls for off spec
    expect(World.rolls({ "one", "two", "three" }, false, always, true)[3]).toEqual({
      name = "three",
      value = 3,
      high = 99,
    })
    expect(World.rolls({ "one", "two" }, false, always, true)[2].high).toBeNil()
  end)
end)
