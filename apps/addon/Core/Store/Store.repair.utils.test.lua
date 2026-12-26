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
    expect(Store.repairDesk(nil)).toEqual({ drops = {}, results = {} })
    expect(Store.repairDesk({ drops = {} })).toEqual({ drops = {}, results = {} })
    expect(Store.fresh().schema).toBe(Store.SCHEMA)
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
