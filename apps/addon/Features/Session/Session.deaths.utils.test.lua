local fixtures = require("fixtures")
local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Session/" }))
local Session = ns.module("Features.Session")
local key = Session.key

---@param countDeaths boolean?
---@return RaidNightSession session
---@return RaidNightPull pull
local function openPull(countDeaths)
  local session = Session.new(nil, 1000)
  local pull = Session.pullStart(session, 501, "Chillhowl", fixtures.members(), 1100, countDeaths)
  return session, pull --[[@as RaidNightPull]]
end

describe("deaths counted from the game's death events", function()
  it("counts every death, twice for someone who was brought back and died again", function()
    local session, pull = openPull(true)
    Session.death(pull, "Quill Greymantle", true)
    Session.death(pull, "Vexa Nightbloom", true)
    Session.death(pull, "Quill Greymantle", true)
    Session.death(pull, nil, true) -- a pet, an enemy or a feigned death
    Session.pullEnd(session, 501, false, fixtures.members(), 1400)
    expect(pull.died).toEqual({ [key("Quill Greymantle")] = 2, [key("Vexa Nightbloom")] = 1 })
    expect(pull.diedUnsure).toBeNil()
  end)

  it("knows that nobody died", function()
    local session, pull = openPull(true)
    Session.pullEnd(session, 501, true, fixtures.members(), 1400)
    expect(pull.died).toEqual({})
  end)

  it("has no count at all once a death could not be told", function()
    local session, pull = openPull(true)
    Session.death(pull, "Quill Greymantle", true)
    Session.death(pull, nil, false)
    Session.pullEnd(session, 501, false, fixtures.members(), 1400)
    expect(pull.died).toBeNil()
    expect(pull.diedUnsure).toBeNil()
  end)

  it("counts nothing in a client without death events, whoever is dead at the end", function()
    local session, pull = openPull(false)
    Session.death(pull, "Quill Greymantle", true)
    local members = fixtures.members()
    members[3].dead = true
    Session.pullEnd(session, 501, true, members, 1400)
    expect(pull.dead).toEqual({ key("Quill Greymantle") })
    expect(pull.died).toBeNil()
  end)

  it("drops the count of a fight the game reloaded in", function()
    local session, pull = openPull(true)
    Session.death(pull, "Quill Greymantle", true)
    Session.pullStart(session, 502, "Well of Sorrow", fixtures.members(), 2000, true)
    expect(pull.d).toBe(900)
    expect(pull.died).toBeNil()
    local again = Session.new(nil, 1000)
    local open = Session.pullStart(again, 501, "Chillhowl", fixtures.members(), 1100, true)
    Session.deathsUnsure(open)
    Session.pullEnd(again, 501, true, fixtures.members(), 1400)
    expect(open.died).toBeNil()
  end)
end)

describe("deaths from the game's meter", function()
  it("adds up the rows of the people the session saw, in place of the events' count", function()
    local session, pull = openPull(true)
    Session.death(pull, "Brakk Stonehollow", true)
    Session.pullEnd(session, 501, false, fixtures.members(), 1400)
    Session.meterDeaths(session, pull, {
      { "Quill Greymantle", 1 },
      { "Vexa Nightbloom", 1 },
      { "Quill Greymantle", 1 },
      { "A Passing Pet", 1 },
      { "Mendra Thornwick", 0 },
      { "Brakk Stonehollow", "secret" },
    })
    expect(pull.died).toEqual({ [key("Quill Greymantle")] = 2, [key("Vexa Nightbloom")] = 1 })
  end)

  it("says nobody died for an empty list", function()
    local session, pull = openPull(false)
    Session.pullEnd(session, 501, true, fixtures.members(), 1400)
    Session.meterDeaths(session, pull, {})
    expect(pull.died).toEqual({})
  end)
end)

describe("Session.deaths", function()
  it("adds up the finished pulls that counted deaths, and says how many those were", function()
    local session = Session.new(nil, 1000)
    Session.pullStart(session, 501, "Chillhowl", fixtures.members(), 1100, false)
    Session.pullEnd(session, 501, false, fixtures.members(), 1200)
    local pull = Session.pullStart(session, 501, "Chillhowl", fixtures.members(), 1300, true)
    Session.death(pull, "Quill Greymantle", true)
    Session.death(pull, "Quill Greymantle", true)
    Session.death(pull, "Vexa Nightbloom", true)
    local deaths, pulls = Session.deaths(session)
    expect({ deaths, pulls }).toEqual({ 0, 0 }) -- the second fight is still open
    Session.pullEnd(session, 501, true, fixtures.members(), 1400)
    deaths, pulls = Session.deaths(session)
    expect({ deaths, pulls }).toEqual({ 3, 1 })
  end)
end)
