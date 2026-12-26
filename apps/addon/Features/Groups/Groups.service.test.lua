local fixtures = require("fixtures")
local mock = require("wow-mock")

---@return table raw a plan as pasted, with groups for boss 1
local function grouped()
  local raw = fixtures.rawPlan()
  -- boss 1: Brakk and Mendra in group 1, Quill and Vexa in group 2
  raw.bosses[1].g = { { 1, 2 }, { 3, 4 } }
  return raw
end

---@param groups integer[]
---@param extra table?
---@return table ns
local function start(groups, extra)
  local members = fixtures.members()
  members[1].rank = 2
  for i = 1, #members do
    members[i].group = groups[i]
  end
  local initial = { members = members }
  for key, value in pairs(extra or {}) do
    initial[key] = value
  end
  mock.install(initial)
  local live = mock.loadToc("", "RaidNight")
  local ok = live.module("Features.PlanInUse").importText(live.module("Core.Codec").pack(grouped()))
  expect(ok).toBeTruthy()
  return live
end

---@param text string
---@return boolean
local function printed(text)
  for _, line in ipairs(mock.registry.printed) do
    if line:find(text, 1, true) then
      return true
    end
  end
  return false
end

---@return integer[]
local function groupsNow()
  local out = {}
  for index, member in ipairs(mock.state.members) do
    out[index] = member.group
  end
  return out
end

describe("sorting the raid groups in the game", function()
  it("puts everyone in the planned group and says so", function()
    local live = start({ 2, 3, 1, 1 })
    local ok = live.module("Features.Groups").sort(1)
    expect(ok).toBe(true)
    mock.advance(10)
    expect(groupsNow()).toEqual({ 1, 1, 2, 2 })
    expect(printed("The groups are as planned.")).toBe(true)
    expect(live.module("Features.Groups").running()).toBe(false)
    expect(mock.registry.errors).toEqual({})
  end)

  it("shows the action on the Raid tab and runs it from there", function()
    local live = start({ 2, 2, 1, 1 })
    live.module("UI.Window").show("raid")
    expect(mock.hasButton("Sort the groups")).toBe(true)
    mock.click("Sort the groups")
    mock.advance(10)
    expect(groupsNow()).toEqual({ 1, 1, 2, 2 })
    expect(mock.hasButton("Sort the groups")).toBe(false)
    expect(mock.registry.errors).toEqual({})
  end)

  it("asks the game for nothing when the groups are right already", function()
    local live = start({ 1, 1, 2, 2 })
    live.module("Features.Groups").sort(1)
    expect(mock.registry.moved).toEqual({})
    expect(printed("The groups are as planned.")).toBe(true)
  end)

  it("refuses during a fight, for a member, outside a raid and without groups in the plan", function()
    local Sorter = start({ 2, 2, 1, 1 }, { combat = true }).module("Features.Groups")
    local ok, why = Sorter.sort(1)
    expect(ok).toBe(false)
    expect(why).toBe("Players cannot be moved during a fight.")

    ok, why = start({ 2, 2, 1, 1 }, { leader = false }).module("Features.Groups").sort(1)
    expect(ok).toBe(false)
    expect(why).toBe("Only the raid leader or an assistant can move players.")

    ok, why = start({ 2, 2, 1, 1 }, { raid = false }).module("Features.Groups").sort(1)
    expect(ok).toBe(false)
    expect(why).toBe("You are not in a raid group.")

    ok, why = start({ 2, 2, 1, 1 }).module("Features.Groups").sort(2)
    expect(ok).toBe(false)
    expect(why).toBe("This plan has no groups for that boss. Copy the plan from the raid's page again.")
    expect(mock.registry.moved).toEqual({})
  end)

  it("gives up and says how many are left when the game ignores the moves", function()
    local live = start({ 2, 2, 1, 1 }, { deafGroups = true })
    live.module("Features.Groups").sort(1)
    mock.advance(60)
    expect(live.module("Features.Groups").running()).toBe(false)
    expect(printed("4 players could not be moved. Move them by hand.")).toBe(true)
    expect(groupsNow()).toEqual({ 2, 2, 1, 1 })
    -- it asked a few times, not forever
    expect(#mock.registry.moved <= 8).toBe(true)
    expect(mock.registry.errors).toEqual({})
  end)

  it("stops when a fight starts in the middle", function()
    local live = start({ 2, 2, 1, 1 }, { deafGroups = true })
    live.module("Features.Groups").sort(1)
    mock.state.combat = true
    mock.advance(60)
    expect(live.module("Features.Groups").running()).toBe(false)
    expect(printed("Players cannot be moved during a fight.")).toBe(true)
  end)

  it("does not start a second run while one is going", function()
    local live = start({ 2, 2, 1, 1 }, { deafGroups = true })
    expect(live.module("Features.Groups").sort(1)).toBe(true)
    local ok, why = live.module("Features.Groups").sort(1)
    expect(ok).toBe(false)
    expect(why).toBe("The groups are being sorted already.")
  end)
end)
