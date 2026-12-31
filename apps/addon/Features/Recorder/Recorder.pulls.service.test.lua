local fixtures = require("fixtures")
local mock = require("wow-mock")

---@param initial table?
---@return table ns
local function start(initial)
  local members = fixtures.members()
  members[1].rank = 2
  local state = { members = members }
  for key, value in pairs(initial or {}) do
    state[key] = value
  end
  mock.install(state)
  return mock.loadToc("", "RaidNight")
end

describe("recording a boss fight", function()
  it("writes down the pull and how it ended", function()
    local ns = start()
    mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
    mock.advance(60)
    mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 1)
    local pull = ns.module("Core.Store").session().pulls[1]
    expect(pull.name).toBe("Chillhowl")
    expect(pull.kill).toBe(true)
    expect(pull.d).toBe(60)
    expect(mock.registry.errors).toEqual({})
  end)
end)

local METER = { { name = "Chillhowl", dmg = { { "Quill Greymantle", 120000 } } } }

---@param ns table
---@param kill boolean
---@param during fun()?
---@return RaidNightPull
local function fight(ns, kill, during)
  mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
  if during then
    during()
  end
  mock.advance(300)
  mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, kill and 1 or 0)
  mock.advance(5)
  local pulls = ns.module("Core.Store").session().pulls
  return pulls[#pulls]
end

describe("deaths in a boss fight", function()
  it("come from the game's meter when it lists them, twice for someone who died twice", function()
    METER[1].died = { { "Quill Greymantle" }, { "Vexa Nightbloom" }, { "Quill Greymantle" }, { "Vexa's Wolf" } }
    local ns = start({ meter = METER, meterDeaths = true })
    local key = ns.module("Features.Session").key
    local pull = fight(ns, false)
    expect(pull.died).toEqual({ [key("Quill Greymantle")] = 2, [key("Vexa Nightbloom")] = 1 })
    expect(mock.registry.errors).toEqual({})
  end)

  it("are known to be none when the meter lists nobody", function()
    METER[1].died = {}
    local pull = fight(start({ meter = METER, meterDeaths = true }), true)
    expect(pull.died).toEqual({})
  end)

  it("are counted from death events when the meter lists no deaths", function()
    METER[1].died = { { "Brakk Stonehollow" } } -- a meter without a deaths list is never asked for one
    local ns = start({ meter = METER, deathEvents = true })
    local key = ns.module("Features.Session").key
    local members = mock.state.members
    members[4].feign = true
    local pull = fight(ns, true, function()
      mock.fire("UNIT_DIED", "Player-3")
      mock.fire("UNIT_DIED", "Pet-3")
      mock.fire("UNIT_DIED", "Creature-0-1-2-3")
      mock.fire("UNIT_DIED", "Player-4") -- feigning
      mock.fire("UNIT_DIED", "Player-3") -- brought back, and dead again
      mock.fire("UNIT_DIED", "Player-2")
    end)
    expect(pull.died).toEqual({ [key("Quill Greymantle")] = 2, [key("Mendra Thornwick")] = 1 })
    expect(pull.dmg).toBeTruthy()
    expect(mock.registry.errors).toEqual({})
  end)

  it("count no death outside a boss fight", function()
    local ns = start({ deathEvents = true })
    mock.fire("UNIT_DIED", "Player-3")
    local pull = fight(ns, true)
    mock.fire("UNIT_DIED", "Player-2")
    expect(pull.died).toEqual({})
  end)

  it("are left out of a fight in which the game hid a death", function()
    local ns = start({ deathEvents = true })
    local pull = fight(ns, false, function()
      mock.fire("UNIT_DIED", "Player-3")
      mock.fire("UNIT_DIED", mock.SECRET)
    end)
    expect(pull.died).toBeNil()
    -- the next fight is counted again
    pull = fight(ns, true, function()
      mock.fire("UNIT_DIED", "Player-2")
    end)
    expect(pull.died).toEqual({ [ns.module("Features.Session").key("Mendra Thornwick")] = 1 })
    expect(mock.registry.errors).toEqual({})
  end)

  it("are left out when the game hides who feigns or what a death's unit is", function()
    local ns = start({ deathEvents = true, tokens = { ["Player-2"] = mock.SECRET } })
    mock.state.members[3].feign = mock.SECRET
    expect(fight(ns, false, function()
      mock.fire("UNIT_DIED", "Player-3")
    end).died).toBeNil()
    expect(fight(ns, false, function()
      mock.fire("UNIT_DIED", "Player-2")
    end).died).toBeNil()
    expect(mock.registry.errors).toEqual({})
  end)

  it("take the meter's list over the events' count when the client has both", function()
    METER[1].died = { { "Vexa Nightbloom" } }
    local ns = start({ meter = METER, meterDeaths = true, deathEvents = true })
    local pull = fight(ns, true, function()
      mock.fire("UNIT_DIED", "Player-3")
    end)
    expect(pull.died).toEqual({ [ns.module("Features.Session").key("Vexa Nightbloom")] = 1 })
  end)

  it("keep the events' count when the meter has no numbers for the fight", function()
    local ns = start({ meter = {}, meterDeaths = true, deathEvents = true })
    local pull = fight(ns, true, function()
      mock.fire("UNIT_DIED", "Player-3")
    end)
    mock.advance(15)
    expect(pull.died).toEqual({ [ns.module("Features.Session").key("Quill Greymantle")] = 1 })
  end)

  it("are unknown in a client that offers neither, whoever lies dead at the end", function()
    local ns = start({ meter = METER })
    mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
    mock.state.members[3].dead = true
    mock.fire("UNIT_DIED", "Player-3")
    mock.advance(300)
    mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 0)
    mock.advance(5)
    local pull = ns.module("Core.Store").session().pulls[1]
    expect(#pull.dead).toBe(1)
    expect(pull.died).toBeNil()
    local report = ns.module("Features.Report").build(ns.module("Core.Store").session(), nil, nil, "0.3.0")
    expect(report.pulls[1].died).toBeNil()
    expect(mock.registry.errors).toEqual({})
  end)
end)
