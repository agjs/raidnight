local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Store/Store.defaults.constants.lua",
  "Core/Store/Store.shapes.constants.lua",
  "Core/Store/Store.repair.utils.lua",
  "Core/Store/Store.service.lua",
  "Core/Store/Store.sessions.service.lua",
})
local Store = ns.module("Core.Store")

local function readPlan(raw)
  return type(raw) == "table" and raw.kind == "plan" and raw or nil
end

local function session(start)
  return { v = 1, start = start, last = start, people = {}, order = {}, pulls = {}, checks = {}, loot = {} }
end

describe("Store.load", function()
  it("starts fresh when nothing was saved", function()
    RaidNightDB = nil
    local db = Store.load(readPlan)
    expect(db.schema).toBe(Store.SCHEMA)
    expect(Store.setting("announce")).toBe(true)
    expect(Store.plan()).toBeNil()
    expect(Store.session()).toBeNil()
  end)

  it("starts fresh when the saved data is not a table", function()
    RaidNightDB = "broken"
    expect(Store.load(readPlan).schema).toBe(Store.SCHEMA)
  end)

  it("keeps settings, and repairs one of the wrong type", function()
    RaidNightDB = { schema = 1, settings = { announce = false, shareWithRaid = "yes" } }
    Store.load(readPlan)
    expect(Store.setting("announce")).toBe(false)
    expect(Store.setting("shareWithRaid")).toBe(true)
  end)

  it("hands no loot out by itself until the player turns that on, also for data saved before the setting", function()
    expect(Store.DEFAULTS.autoLoot).toBe(false)
    RaidNightDB = { schema = 1, settings = { announce = false } }
    Store.load(readPlan)
    expect(Store.setting("autoLoot")).toBe(false)
    RaidNightDB = { schema = 1, settings = { autoLoot = "yes" } }
    Store.load(readPlan)
    expect(Store.setting("autoLoot")).toBe(false)
    RaidNightDB = { schema = 1, settings = { autoLoot = true } }
    Store.load(readPlan)
    expect(Store.setting("autoLoot")).toBe(true)
  end)

  it("drops a saved plan that no longer reads", function()
    RaidNightDB = { schema = 1, plan = { kind = "nonsense" }, planFrom = "site" }
    Store.load(readPlan)
    expect(Store.plan()).toBeNil()
    expect(Store.db.planFrom).toBeNil()
  end)

  it("drops damaged sessions and keeps the good ones", function()
    RaidNightDB = { schema = 1, sessions = { session(1), "junk", { v = 1 }, session(2) } }
    Store.load(readPlan)
    expect(#Store.db.sessions).toBe(2)
    expect(Store.session().start).toBe(2)
  end)

  it("leaves data from a newer addon exactly as it is, and saves nothing over it", function()
    local newer = { schema = 99, plan = { future = true }, sessions = { "anything" } }
    RaidNightDB = newer
    local db = Store.load(readPlan)
    expect(RaidNightDB).toBe(newer)
    expect(newer.schema).toBe(99)
    expect(newer.sessions[1]).toBe("anything")
    expect(Store.readOnly).toBe(true)
    expect(db.schema).toBe(Store.SCHEMA)
    expect(Store.setting("announce")).toBe(true)
    Store.addSession(session(5))
    expect(newer.sessions[1]).toBe("anything")
  end)

  it("drops damaged entries inside a session and keeps the rest of the night", function()
    local saved = session(1)
    saved.people = { brakk = { name = "Brakk", first = 1, last = 2 }, broken = { name = 5 } }
    saved.order = { "brakk", "broken", "gone" }
    saved.pulls = { { e = 1, name = "Boss", t = 1, present = {}, dead = {} }, { e = 2, name = "Boss" }, "junk" }
    saved.loot = { { i = 5, name = "Thing", t = 3, to = "brakk" }, { i = "5" } }
    saved.checks = { { t = 1, rows = {} }, { t = 1 } }
    RaidNightDB = { schema = 1, sessions = { saved } }
    Store.load(readPlan)
    local kept = Store.session()
    expect(kept.order).toEqual({ "brakk" })
    expect(#kept.pulls).toBe(1)
    expect(#kept.loot).toBe(1)
    expect(#kept.checks).toBe(1)
  end)

  it("keeps the loot desk across a reload, without damaged entries", function()
    RaidNightDB = {
      schema = 1,
      desk = {
        drops = { { id = 5, link = "link", name = "Thing" }, { id = "x" } },
        results = { [5] = { winners = { "Brakk" }, rolls = {}, high = 50, t = 1 }, [6] = { winners = "?" }, bad = {} },
      },
    }
    Store.load(readPlan)
    expect(#Store.db.desk.drops).toBe(1)
    expect(Store.db.desk.results[5].high).toBe(50)
    expect(Store.db.desk.results[6]).toBeNil()
    expect(Store.db.desk.results.bad).toBeNil()
  end)
end)

describe("Store plan", function()
  it("saves and clears the plan with where it came from", function()
    RaidNightDB = nil
    Store.load(readPlan)
    Store.savePlan({ kind = "plan" }, "Brakk", 1700)
    expect(select(2, Store.plan())).toBe("Brakk")
    expect(select(3, Store.plan())).toBe(1700)
    Store.clearPlan()
    expect(Store.plan()).toBeNil()
    expect(select(3, Store.plan())).toBeNil()
  end)

  it("drops a time of the plan that is no number, or that has no plan", function()
    RaidNightDB = { schema = 1, plan = { kind = "plan" }, planFrom = "site", planAt = "late" }
    Store.load(readPlan)
    expect(select(3, Store.plan())).toBeNil()
    RaidNightDB = { schema = 1, planAt = 1700 }
    Store.load(readPlan)
    expect(Store.db.planAt).toBeNil()
  end)

  it("warns the raid when a roll starts and shows the button on the minimap, unless told otherwise", function()
    RaidNightDB = { schema = 1, settings = { rollWarning = "yes", minimap = "left" } }
    Store.load(readPlan)
    expect(Store.setting("rollWarning")).toBe(true)
    expect(Store.setting("minimap")).toBe(215)
  end)
end)

describe("Store skips", function()
  it("keeps the skipped names of one raid across a reload, and forgets them for another raid", function()
    RaidNightDB = nil
    Store.load(readPlan)
    Store.skips("raid-1")["Vexa Nightbloom"] = true
    Store.load(readPlan) -- a reload
    expect(Store.skips("raid-1")).toEqual({ ["Vexa Nightbloom"] = true })
    expect(Store.skips("raid-2")).toEqual({})
    expect(Store.skips("raid-1")).toEqual({})
  end)

  it("repairs a damaged list when the saved data is read", function()
    RaidNightDB = { schema = 1, skips = { raid = "raid-1", names = { ["Vexa Nightbloom"] = true, bad = 1 } } }
    Store.load(readPlan)
    expect(Store.db.skips).toEqual({ raid = "raid-1", names = { ["Vexa Nightbloom"] = true } })
    RaidNightDB = { schema = 1, skips = "junk" }
    Store.load(readPlan)
    expect(Store.db.skips).toEqual({ names = {} })
  end)
end)

describe("Store scratch", function()
  it("works in memory and leaves the saved data exactly as it was", function()
    RaidNightDB = { schema = 1, settings = { announce = false }, plan = { kind = "plan" }, planFrom = "site" }
    Store.load(readPlan)
    local saved = RaidNightDB
    Store.addSession(session(1))
    Store.startScratch()
    Store.startScratch() -- a second call changes nothing
    expect(Store.db ~= saved).toBe(true)
    expect(Store.setting("announce")).toBe(false)
    expect(Store.plan()).toBeNil()
    expect(Store.session()).toBeNil()
    Store.set("announce", true)
    Store.savePlan({ kind = "plan", test = true }, "site")
    Store.addSession(session(2))
    expect(RaidNightDB).toBe(saved)
    Store.endScratch()
    expect(Store.db).toBe(saved)
    expect(Store.setting("announce")).toBe(false)
    expect(Store.plan().test).toBeNil()
    expect(#Store.db.sessions).toBe(1)
    expect(Store.session().start).toBe(1)
  end)
end)
