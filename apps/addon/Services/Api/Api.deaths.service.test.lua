local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.meter.service.lua",
  "Services/Api/Api.deaths.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

local SECRET = {}
local meter = {
  GetAvailableCombatSessions = function()
    return {}
  end,
  GetCombatSessionFromID = function()
    return nil
  end,
}

-- A client with death events: raid1 is Brakk, raid2 is Odo the hunter, and `feign` is what it says about Odo.
---@param feign any
---@param change table?
---@return table globals
local function client(feign, change)
  local globals = {
    issecretvalue = function(value)
      return value == SECRET
    end,
    UnitTokenFromGUID = function(guid)
      return ({ ["Player-1"] = "raid1", ["Player-2"] = "raid2", ["Pet-2"] = "raidpet2", ["Player-9"] = "player" })[guid]
    end,
    UnitIsFeignDeath = function(unit)
      return unit == "raid2" and feign or false
    end,
    GetRaidRosterInfo = function(index)
      return ({ "Brakk Stonehollow", "Odo Fennick" })[index]
    end,
    UnitName = function(unit)
      return unit == "player" and "Mira" or nil
    end,
  }
  for name, value in pairs(change or {}) do
    globals[name] = value
  end
  return globals
end

---@param guid any
---@return table result name and known
local function deathOf(guid)
  local name, known = Api.deathOf(guid)
  return { name = name, known = known }
end

describe("Api.deathsSource", function()
  it("is the meter when the meter lists deaths", function()
    ns.withGlobals(client(false, { C_DamageMeter = meter, Enum = { DamageMeterType = { Deaths = 9 } } }), function()
      expect(Api.deathsSource()).toBe("meter")
    end)
  end)

  it("is the death events when the meter lists none, or there is no meter", function()
    ns.withGlobals(client(false, { C_DamageMeter = meter, Enum = { DamageMeterType = {} } }), function()
      expect(Api.deathsSource()).toBe("events")
    end)
    ns.withGlobals(client(false, { C_DamageMeter = false, Enum = { DamageMeterType = { Deaths = 9 } } }), function()
      expect(Api.deathsSource()).toBe("events")
    end)
  end)

  it("is nothing when the client offers neither", function()
    local globals = { C_DamageMeter = false, Enum = false, UnitTokenFromGUID = false, UnitIsFeignDeath = false }
    ns.withGlobals(globals, function()
      expect(Api.deathsSource()).toBeNil()
      expect(Api.countsDeathEvents()).toBe(false)
      expect(deathOf("Player-1")).toEqual({ known = false })
    end)
  end)
end)

describe("Api.deathOf", function()
  it("names a group member who died, in a raid and as the player", function()
    ns.withGlobals(client(false), function()
      expect(deathOf("Player-1")).toEqual({ name = "Brakk Stonehollow", known = true })
      expect(deathOf("Player-9")).toEqual({ name = "Mira", known = true })
    end)
  end)

  it("counts neither a pet nor an enemy", function()
    ns.withGlobals(client(false), function()
      expect(deathOf("Pet-2")).toEqual({ known = true })
      expect(deathOf("Creature-0-1-2-3")).toEqual({ known = true })
    end)
  end)

  it("does not count a hunter feigning death", function()
    ns.withGlobals(client(true), function()
      expect(deathOf("Player-2")).toEqual({ known = true })
    end)
    ns.withGlobals(client(false), function()
      expect(deathOf("Player-2")).toEqual({ name = "Odo Fennick", known = true })
    end)
  end)

  it("says it does not know when the game hides who it was, and guesses nobody", function()
    ns.withGlobals(client(SECRET), function()
      expect(deathOf("Player-2")).toEqual({ known = false })
    end)
    local hiddenUnit = client(false)
    hiddenUnit.UnitTokenFromGUID = function()
      return SECRET
    end
    ns.withGlobals(hiddenUnit, function()
      expect(deathOf("Player-1")).toEqual({ known = false })
    end)
    local hiddenName = client(false)
    hiddenName.GetRaidRosterInfo = function()
      return SECRET
    end
    ns.withGlobals(hiddenName, function()
      expect(deathOf("Player-1")).toEqual({ known = false })
    end)
    ns.withGlobals(client(false), function()
      expect(deathOf(nil)).toEqual({ known = false })
    end)
  end)

  it("says it does not know when the game raises an error", function()
    local failing = client(false)
    failing.UnitTokenFromGUID = function()
      error("not for addons")
    end
    ns.withGlobals(failing, function()
      expect(deathOf("Player-1")).toEqual({ known = false })
    end)
    local noFeign = client(false)
    noFeign.UnitIsFeignDeath = function()
      error("not for addons")
    end
    ns.withGlobals(noFeign, function()
      expect(deathOf("Player-1")).toEqual({ known = false })
    end)
  end)
end)
