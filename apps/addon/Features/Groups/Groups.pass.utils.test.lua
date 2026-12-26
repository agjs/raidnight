local fixtures = require("fixtures")
local mock = require("wow-mock")

mock.install()
local ns = mock.loadToc("", "RaidNight")
local Plan = ns.module("Features.Plan")
local Groups = ns.module("Features.Groups")

---@return table raw a plan as pasted, with groups for boss 1
local function grouped()
  local raw = fixtures.rawPlan()
  -- boss 1: Brakk and Mendra in group 1, Quill and Vexa in group 2
  raw.bosses[1].g = { { 1, 2 }, { 3, 4 } }
  return raw
end

---@param groups integer[]
---@return table[]
local function raid(groups)
  local names = { "Brakk Stonehollow", "Mendra Thornwick", "Quill Greymantle", "Vexa Nightbloom" }
  local out = {}
  for i = 1, #groups do
    out[i] = { name = names[i] or ("Guest " .. i), group = groups[i], index = i }
  end
  return out
end

-- Carries out rounds on a copy of the raid, as the game would, until nothing is left to do.
---@param wanted RaidNightWanted
---@param members table[]
---@return integer rounds
local function settle(wanted, members)
  local rounds = 0
  while true do
    local changes = Groups.pass(wanted, members)
    if #changes == 0 then
      return rounds
    end
    rounds = rounds + 1
    local touched = {}
    for _, change in ipairs(changes) do
      if change.kind == "swap" then
        expect(touched[change.a]).toBeNil()
        expect(touched[change.b]).toBeNil()
        touched[change.a], touched[change.b] = true, true
        members[change.a].group, members[change.b].group = members[change.b].group, members[change.a].group
      else
        expect(touched[change.index]).toBeNil()
        touched[change.index] = true
        members[change.index].group = change.group
      end
    end
    if rounds > 40 then
      error("the rounds do not end")
    end
  end
end

---@param members table[]
---@return table<integer, integer>
local function sizes(members)
  local out = {}
  for _, member in ipairs(members) do
    out[member.group] = (out[member.group] or 0) + 1
  end
  return out
end

describe("Groups.pass", function()
  local plan = Plan.read(grouped())
  local index = Plan.index(plan)

  it("has nothing to do when everyone is in place", function()
    local members = raid({ 1, 1, 2, 2 })
    expect(Groups.pass(Groups.wanted(plan, index, 1, members), members)).toEqual({})
    expect(Groups.misplaced(Groups.wanted(plan, index, 1, members), members)).toBe(0)
  end)

  it("swaps two players who sit in each other's group", function()
    local members = raid({ 2, 1, 1, 2 })
    local wanted = Groups.wanted(plan, index, 1, members)
    expect(Groups.misplaced(wanted, members)).toBe(2)
    expect(Groups.pass(wanted, members)).toEqual({ { kind = "swap", a = 1, b = 3 } })
  end)

  it("moves a player into a group that has room", function()
    local members = raid({ 1, 1, 2, 3 })
    local wanted = Groups.wanted(plan, index, 1, members)
    expect(Groups.pass(wanted, members)).toEqual({ { kind = "move", index = 4, group = 2 } })
  end)

  it("sorts forty shuffled players into eight groups, never touching a player twice in a round", function()
    local raw = fixtures.rawPlan()
    raw.players, raw.bosses[1]["in"], raw.bosses[1].g = {}, {}, {}
    raw.reserves, raw.holds = {}, {}
    for i = 1, 40 do
      raw.players[i] = { id = "c-" .. i, n = "Player" .. i, s = "Test", c = "MAGE", r = "ranged" }
      raw.bosses[1]["in"][i] = i
      local group = math.floor((i - 1) / 5) + 1
      raw.bosses[1].g[group] = raw.bosses[1].g[group] or {}
      table.insert(raw.bosses[1].g[group], i)
    end
    raw.bosses[2]["in"] = { 1 }
    local big = Plan.read(raw)
    local members = {}
    for i = 1, 40 do
      -- a fixed shuffle: player i sits in the group of player (i * 7 mod 40)
      local seat = (i * 7) % 40
      members[i] = { name = "Player" .. i .. " Test", group = math.floor(seat / 5) + 1, index = i }
    end
    local wanted = Groups.wanted(big, Plan.index(big), 1, members)
    expect(Groups.misplaced(wanted, members) > 20).toBe(true)
    local rounds = settle(wanted, members)
    expect(Groups.misplaced(wanted, members)).toBe(0)
    expect(sizes(members)).toEqual({ 5, 5, 5, 5, 5, 5, 5, 5 })
    expect(rounds <= Groups.MAX_ROUNDS).toBe(true)
  end)

  it("never puts a sixth player in a group", function()
    local members = raid({ 3, 3, 3, 3 })
    for i = 5, 9 do
      members[i] = { name = "Guest " .. i, group = 1, index = i }
    end
    local wanted = Groups.wanted(plan, index, 1, members)
    settle(wanted, members)
    for _, size in pairs(sizes(members)) do
      expect(size <= 5).toBe(true)
    end
    expect(Groups.misplaced(wanted, members)).toBe(0)
  end)
end)
