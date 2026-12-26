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

describe("Store sessions", function()
  it("keeps one open session and closes the one before it", function()
    RaidNightDB = nil
    Store.load(readPlan)
    local first = Store.addSession(session(1))
    local second = Store.addSession(session(2))
    expect(first.closed).toBe(true)
    expect(Store.session()).toBe(second)
    Store.closeSession()
    expect(Store.session()).toBeNil()
    expect(Store.lastSession()).toBe(second)
  end)

  it("keeps only the most recent sessions", function()
    RaidNightDB = nil
    Store.load(readPlan)
    for i = 1, Store.MAX_SESSIONS + 3 do
      Store.addSession(session(i))
    end
    expect(#Store.db.sessions).toBe(Store.MAX_SESSIONS)
    expect(Store.db.sessions[1].start).toBe(4)
  end)
end)
