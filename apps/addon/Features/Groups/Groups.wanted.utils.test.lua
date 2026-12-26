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

describe("Plan groups", function()
  it("reads the groups of a boss", function()
    local plan = Plan.read(grouped())
    expect(Plan.groups(plan, 1)).toEqual({ [1] = 1, [2] = 1, [3] = 2, [4] = 2 })
    expect(Plan.groups(plan, 2)).toBeNil()
    expect(Plan.groups(plan, 9)).toBeNil()
  end)

  it("drops groups that break a rule and keeps the rest of the plan", function()
    for _, bad in ipairs({
      { { 1, 1 } }, -- the same player twice in a group
      { { 1 }, { 1 } }, -- the same player in two groups
      { { 99 } }, -- nobody has that number
      { { 1, 2, 3, 4, 5, 1 } }, -- six in a group
      { {}, {}, {}, {}, {}, {}, {}, {}, {} }, -- nine groups
      "groups",
    }) do
      local raw = grouped()
      raw.bosses[1].g = bad
      local plan = Plan.read(raw)
      expect(plan).toBeTruthy()
      expect(Plan.groups(plan, 1)).toBeNil()
    end
  end)

  it("keeps the groups in the plan that is shared with the raid", function()
    local plan = Plan.read(grouped())
    local again = Plan.read(Plan.forSharing(plan))
    expect(Plan.groups(again, 1)).toEqual(Plan.groups(plan, 1))
  end)
end)

describe("Groups.wanted", function()
  local plan = Plan.read(grouped())
  local index = Plan.index(plan)

  it("is nil when the boss has no groups", function()
    expect(Groups.wanted(plan, index, 2, raid({ 1, 1, 1, 1 }))).toBeNil()
  end)

  it("seats planned players in their group", function()
    local wanted = Groups.wanted(plan, index, 1, raid({ 2, 2, 1, 1 }))
    expect(wanted).toEqual({ 1, 1, 2, 2 })
  end)

  it("leaves a player the plan does not seat where they are while there is room", function()
    local members = raid({ 1, 1, 2, 2, 2 })
    expect(Groups.wanted(plan, index, 1, members)[5]).toBe(2)
  end)

  it("moves a player the plan does not seat out of a group that the planned players fill", function()
    local raw = grouped()
    for i = 6, 9 do
      raw.players[i] = { id = "c-" .. i, n = "Extra" .. i, s = "Test", c = "MAGE", r = "ranged" }
    end
    raw.bosses[1]["in"] = { 1, 2, 3, 4, 6, 7, 8 }
    raw.bosses[1].g = { { 1, 2, 6, 7, 8 }, { 3, 4 } }
    local full = Plan.read(raw)
    local members = raid({ 1, 1, 2, 2 })
    for i = 6, 8 do
      members[#members + 1] = { name = "Extra" .. i .. " Test", group = 3, index = #members + 1 }
    end
    members[#members + 1] = { name = "Guest Nine", group = 1, index = #members + 1 }
    local wanted = Groups.wanted(full, Plan.index(full), 1, members)
    expect(wanted[8]).toBe(8) -- the guest: group 1 is full of planned players, so the last group with room
    expect(wanted[5]).toBe(1)
  end)
end)
