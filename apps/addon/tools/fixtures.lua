-- Sample data shared by the tests: a small raid as the site would send it.
local Fixtures = {}

function Fixtures.rawPlan()
  return {
    v = 1,
    kind = "plan",
    made = 1767000000,
    raid = {
      id = "raid-1",
      name = "The Barrow Deeps",
      key = "barrow-deeps",
      at = 1767040000,
      size = 10,
      community = "The Late Shift",
    },
    players = {
      { id = "c-brakk", n = "Brakk", s = "Stonehollow", c = "WARRIOR", r = "tank" },
      { id = "c-mendra", n = "Mendra", s = "Thornwick", c = "PRIEST", r = "healer" },
      { id = "c-quill", n = "Quill", s = "Greymantle", c = "WARLOCK", r = "ranged" },
      { id = "c-vexa", n = "Vexa", s = "Nightbloom", c = "ROGUE", r = "melee" },
      { id = "c-hollow", n = "Hollow", s = "Ashfall", c = "MAGE", r = "ranged", b = true },
    },
    bosses = {
      { p = 1, n = "Chillhowl", a = { "Deepscar Matriarch" }, ["in"] = { 1, 2, 3, 4 } },
      { p = 2, n = "Well of Sorrow", a = {}, ["in"] = { 1, 2, 3, 5 } },
    },
    reserves = {
      { i = 17064, n = "Shard of the Scale", p = { 3, 4 } },
      { i = 17070, n = "Fang of the Deep", p = { 1 } },
    },
    holds = { { i = 17080, n = "Crown of Frost", p = 2 } },
    sales = { { i = 17090, n = "Ember of the Deep", g = 500 } },
  }
end

function Fixtures.members()
  return {
    { name = "Brakk Stonehollow", class = "WARRIOR", online = true },
    { name = "Mendra Thornwick", class = "PRIEST", online = true },
    { name = "Quill Greymantle", class = "WARLOCK", online = true },
    { name = "Vexa Nightbloom", class = "ROGUE", online = true },
  }
end

function Fixtures.link(id, name)
  return "|cffa335ee|Hitem:" .. id .. ":0:0:0:0:0:0:0|h[" .. name .. "]|h|r"
end

return Fixtures
