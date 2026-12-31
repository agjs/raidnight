local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Store/Store.defaults.constants.lua",
  "Core/Store/Store.shapes.constants.lua",
  "Core/Store/Store.repair.utils.lua",
  "Core/Store/Store.service.lua",
  "Core/Store/Store.sessions.service.lua",
})
local Store = ns.module("Core.Store")

describe("Store repairs", function()
  it("gives empty lists for what is not there", function()
    expect(Store.repairSessions("junk")).toEqual({})
    expect(Store.repairDesk(nil)).toEqual({ drops = {}, results = {}, byHand = {} })
    expect(Store.repairDesk({ drops = {} })).toEqual({ drops = {}, results = {}, byHand = {} })
    expect(Store.fresh().schema).toBe(Store.SCHEMA)
  end)

  it("keeps what the desk left to the leader, and drops anything else saved in its place", function()
    local desk =
      { drops = {}, results = {}, source = "corpse-1", byHand = { [17080] = true, [5] = "yes", name = true } }
    expect(Store.repairDesk(desk)).toEqual({
      drops = {},
      results = {},
      source = "corpse-1",
      byHand = { [17080] = true },
    })
    -- saved by a version that did not know of it
    local old = Store.repairDesk({ drops = {}, results = {}, source = 7 })
    expect(old).toEqual({ drops = {}, results = {}, byHand = {} })
    expect(Store.repairDesk({ drops = {}, results = {}, byHand = "junk" }).byHand).toEqual({})
  end)

  it("keeps the players no longer invited with their raid, and drops anything else saved in its place", function()
    local skips = { raid = "raid-1", names = { ["Vexa Nightbloom"] = true, ["Quill Greymantle"] = "yes", [4] = true } }
    expect(Store.repairSkips(skips)).toEqual({ raid = "raid-1", names = { ["Vexa Nightbloom"] = true } })
    expect(Store.repairSkips(nil)).toEqual({ names = {} }) -- saved by a version that did not know of it
    expect(Store.repairSkips("junk")).toEqual({ names = {} })
    expect(Store.repairSkips({ raid = "raid-1", names = "junk" })).toEqual({ names = {} })
    expect(Store.repairSkips({ raid = 7, names = { ["Vexa Nightbloom"] = true } })).toEqual({ names = {} })
    expect(Store.fresh().skips).toEqual({ names = {} })
  end)

  it("drops a session of another version, and a pull whose duration is not a number", function()
    local session = { v = 2, start = 1, last = 1, people = {}, order = {}, pulls = {}, checks = {}, loot = {} }
    expect(Store.repairSessions({ session })).toEqual({})
    session.v = 1
    session.pulls = {
      { e = 1, name = "Boss", t = 1, present = {}, dead = {}, d = 30 },
      { e = 2, name = "Boss", t = 2, present = {}, dead = {}, d = "long" },
    }
    expect(#Store.repairSessions({ session })[1].pulls).toBe(1)
  end)
end)
