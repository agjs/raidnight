local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Session = ns.module("UI.Views"), ns.module("Features.Session")
local actions = views.actions

---@param blocks table[]
---@param kind string
---@return table?
local function first(blocks, kind)
  for _, block in ipairs(blocks) do
    if block.kind == kind then
      return block
    end
  end
  return nil
end

---@return table ctx a raid whose plan seats Brakk and Mendra in group 1, Quill and Vexa in group 2
local function raid()
  local ctx = views.context(ns, { inRaid = true, me = "Brakk Stonehollow" })
  ctx.plan.bosses[1].g = { { 1, 2 }, { 3, 4 } }
  for index, member in ipairs(ctx.members) do
    member.index, member.group = index, index <= 3 and 1 or 2
  end
  return ctx
end

describe("Views.raid", function()
  it("explains how to get a plan when there is none, and offers a pretend raid to try it on", function()
    local blocks = Views.raid({ plan = nil })
    expect(#blocks).toBe(1)
    expect(blocks[1].kind).toBe("empty")
    expect(Views.text(blocks)).toContain("No raid plan yet")
    expect(actions(blocks)).toEqual({ "import", "tour" })
    expect(blocks[1].buttons[1].style).toBe("primary")
    expect(blocks[1].buttons[2].action.move).toBe("start")
  end)

  it("offers no pretend raid in a group, where test mode cannot start", function()
    expect(actions(Views.raid({ plan = nil, inGroup = true }))).toEqual({ "import" })
  end)

  it("starts with one slim line: whose groups these are, and how many of the boss's players are here", function()
    local members = fixtures.members()
    table.remove(members, 4)
    local blocks = Views.raid(views.context(ns, { members = members }))
    expect(blocks[1]).toEqual({ kind = "caption", text = "Groups", bar = { here = 3, of = 4 } })
    expect(Views.text(blocks)).toContain("Groups\n3 of 4 here  1 missing")
  end)

  it("says for which boss the groups are when the bosses have groups of their own", function()
    local ctx = raid()
    expect(Views.raid(ctx)[1].text).toBe("Groups \194\183 for Chillhowl, boss 1 of 2")
    ctx.plan.bosses[2].g = { { 1, 2 }, { 3, 4 } }
    expect(Views.raid(ctx)[1].text).toBe("Groups")
  end)

  it("shows nothing but the groups to a leader: no missing list, no plan buttons", function()
    local members = fixtures.members()
    table.remove(members, 4)
    local ctx = raid()
    ctx.members = { ctx.members[1], ctx.members[2], ctx.members[3] }
    local blocks = Views.raid(ctx)
    expect(actions(blocks)).toEqual({ "sort" })
    expect(Views.text(blocks):find("Vexa", 1, true)).toBeNil()
    expect(views.button(blocks, "Paste a newer plan")).toBeNil()
  end)

  it("moves to the next boss after a kill, and says so when every boss is down", function()
    local ctx = raid()
    local session = Session.new("raid-1", 1000)
    Session.pullStart(session, 501, "Deepscar Matriarch", fixtures.members(), 1100)
    Session.pullEnd(session, 501, true, fixtures.members(), 1400)
    ctx.session = session
    expect(Views.raid(ctx)[1].text).toBe("Groups \194\183 for Well of Sorrow, boss 2 of 2")
    expect(Views.changesText(ctx.plan, 2)).toBe(
      "For Well of Sorrow: Vexa Nightbloom sits out, Hollow Ashfall comes in."
    )
    Session.pullStart(session, 502, "Well of Sorrow", fixtures.members(), 1500)
    Session.pullEnd(session, 502, true, fixtures.members(), 1600)
    expect(Views.raid(ctx)[1]).toEqual({ kind = "caption", text = "All bosses are down" })
  end)

  it("gives anyone who does not lead the group their own night instead", function()
    local ctx = raid()
    ctx.canLead = false
    expect(Views.raid(ctx)[1].text).toBe("Brakk \194\183 Tank")
    expect(Views.text(Views.raid(views.context(ns, { inGroup = false, members = {} })))).toContain(
      "Join the raid group"
    )
  end)
end)

describe("Views.raid groups", function()
  it("draws every member in the group the plan wants, and says where a misplaced one sits now", function()
    local blocks = Views.raid(raid())
    local text = Views.text(blocks)
    expect(text).toContain("1 to move\nSort the groups")
    expect(text).toContain("Group 1  Brakk Stonehollow, Mendra Thornwick")
    expect(text).toContain("Group 2  Quill Greymantle (from 1), Vexa Nightbloom")
    expect(first(blocks, "groups").groups[2].seats[1]).toEqual({
      name = "Quill Greymantle",
      class = "WARLOCK",
      role = "damage",
      from = 1,
    })
    expect(first(blocks, "groups").groups[1].seats[1].role).toBe("tank")
    local sort = assert(views.button(blocks, "Sort the groups"))
    expect(sort.action).toEqual({ type = "sort", boss = 1 })
    expect(sort.style).toBe("primary")
  end)

  it("offers no sort when the groups are as planned, or while one runs", function()
    local ctx = raid()
    ctx.members[3].group = 2
    expect(first(Views.raid(ctx), "line").pill.text).toBe("As planned")
    expect(views.button(Views.raid(ctx), "Sort the groups")).toBeNil()
    ctx = raid()
    ctx.sorting = true
    expect(first(Views.raid(ctx), "line").pill.text).toBe("Sorting")
    expect(views.button(Views.raid(ctx), "Sort the groups")).toBeNil()
  end)

  it("shows the groups as they are for a plan without groups, and none in a party", function()
    local ctx = raid()
    ctx.plan.bosses[1].g = nil
    local text = Views.text(Views.raid(ctx))
    expect(text).toContain("This plan has no groups for this boss.")
    expect(text).toContain("Group 1  Brakk Stonehollow, Mendra Thornwick, Quill Greymantle")
    expect(views.button(Views.raid(ctx), "Sort the groups")).toBeNil()
    ctx = raid()
    ctx.inRaid = false
    expect(first(Views.raid(ctx), "groups")).toBeNil()
    expect(Views.text(Views.raid(ctx))).toContain("this is a party")
  end)
end)
