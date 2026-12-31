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

  it("shows the next boss and that everyone is here, with no line about anyone", function()
    local blocks = Views.raid(views.context(ns))
    local text = Views.text(blocks)
    expect(text).toContain("Next boss \194\183 1 of 2  Chillhowl")
    expect(text).toContain("4 of 4 here")
    expect(text:find("missing", 1, true)).toBeNil()
    expect(first(blocks, "line")).toBeNil()
  end)

  it("names who is missing with their class, and lets a leader invite them", function()
    local members = fixtures.members()
    table.remove(members, 4)
    local blocks = Views.raid(views.context(ns, { members = members }))
    expect(Views.text(blocks)).toContain("3 of 4 here")
    expect(Views.text(blocks)).toContain("1 missing  \nInvite\n  Vexa Nightbloom\nSkip")
    expect(first(blocks, "line").parts).toBeNil() -- the count and the button; the line under it names the player
    expect(blocks[3].parts).toEqual({ { text = "Vexa Nightbloom", class = "ROGUE" } })
    expect(actions(blocks)).toContain("invite")
    expect(views.button(blocks, "Invite").action.names).toEqual({ "Vexa Nightbloom" })
  end)

  it("counts the names past the third instead of listing them, for a member", function()
    local blocks = Views.raid(views.context(ns, { members = {}, inGroup = true, canLead = false }))
    expect(Views.text(blocks)).toContain("4 missing  Brakk Stonehollow, Mendra Thornwick, Quill Greymantle and 1 more")
    local leading = Views.raid(views.context(ns, { members = {}, inGroup = true }))
    expect(Views.text(leading)).toContain("4 missing  \nInvite\n  Brakk Stonehollow\nSkip\n  Mendra Thornwick\nSkip")
    expect(#views.button(leading, "Invite").action.names).toBe(4)
  end)

  it("gives a leader one line per missing player to stop inviting them", function()
    local blocks = Views.raid(views.context(ns, { members = {}, inGroup = true }))
    expect(actions(blocks)).toContain("skip")
    expect(views.button(blocks, "Skip").action).toEqual({ type = "skip", name = "Brakk Stonehollow" })
    expect(views.button(blocks, "Invite again")).toBeNil()
    expect(Views.text(blocks):find("Skipped", 1, true)).toBeNil()
  end)

  it("leaves a skipped player out of the invite and the count, and offers to invite them again", function()
    local skipped = { ["Mendra Thornwick"] = true, ["Hollow Ashfall"] = true } -- Hollow does not play this boss
    local blocks = Views.raid(views.context(ns, { members = {}, inGroup = true, skipped = skipped }))
    local text = Views.text(blocks)
    expect(text).toContain(
      "3 missing  \nInvite\n  Brakk Stonehollow\nSkip\n  Quill Greymantle\nSkip\n  Vexa Nightbloom"
    )
    expect(views.button(blocks, "Invite").action.names).toEqual({
      "Brakk Stonehollow",
      "Quill Greymantle",
      "Vexa Nightbloom",
    })
    expect(text).toContain("Skipped  Mendra Thornwick\nInvite again")
    expect(views.button(blocks, "Invite again").action).toEqual({ type = "unskip", name = "Mendra Thornwick" })
    expect(text:find("Hollow", 1, true)).toBeNil()
  end)

  it("has no invite button once every missing player is skipped", function()
    local members = fixtures.members()
    table.remove(members, 4)
    local skipped = { ["Vexa Nightbloom"] = true }
    local blocks = Views.raid(views.context(ns, { members = members, skipped = skipped }))
    expect(views.button(blocks, "Invite")).toBeNil()
    expect(Views.text(blocks):find("missing", 1, true)).toBeNil()
    expect(Views.text(blocks)).toContain("3 of 4 here")
    expect(actions(blocks)).toContain("unskip")
  end)

  it("names a player who is here but sits the boss out, and one the plan does not know", function()
    local members = fixtures.members()
    members[5] = { name = "Hollow Ashfall", class = "MAGE", online = true }
    members[6] = { name = "Kaja Wildmane", class = "HUNTER", online = true }
    local text = Views.text(Views.raid(views.context(ns, { members = members })))
    expect(text).toContain("1 sitting out  Hollow Ashfall")
    expect(text).toContain("1 not in the plan  Kaja Wildmane")
  end)

  it("gives a member no leader actions", function()
    local members = fixtures.members()
    table.remove(members, 4)
    local blocks = Views.raid(views.context(ns, { members = members, canLead = false, from = "Brakk" }))
    expect(actions(blocks)).toEqual({ "import" })
    expect(Views.text(blocks)).toContain("Sent by Brakk.")
    expect(Views.text(blocks)).toContain("1 missing  Vexa Nightbloom")
    -- a list a member kept from leading an earlier raid hides nobody
    local skipped = { ["Vexa Nightbloom"] = true }
    local mine = Views.raid(views.context(ns, { members = members, canLead = false, skipped = skipped }))
    expect(Views.text(mine)).toContain("1 missing  Vexa Nightbloom")
    expect(actions(mine)).toEqual({ "import" })
  end)

  it("moves to the next boss after a kill, and says who swaps", function()
    local ctx = views.context(ns)
    local session = Session.new("raid-1", 1000)
    Session.pullStart(session, 501, "Deepscar Matriarch", fixtures.members(), 1100)
    Session.pullEnd(session, 501, true, fixtures.members(), 1400)
    ctx.session = session
    local blocks = Views.raid(ctx)
    local text = Views.text(blocks)
    expect(text).toContain("Next boss \194\183 2 of 2  Well of Sorrow")
    expect(text).toContain("Swaps  Vexa out, Hollow in")
    expect(actions(blocks)).toContain("say")
    expect(views.button(blocks, "Tell the raid").action.text).toBe(
      "For Well of Sorrow: Vexa Nightbloom sits out, Hollow Ashfall comes in."
    )
  end)

  it("says so when every boss is down", function()
    local ctx = views.context(ns)
    local session = Session.new("raid-1", 1000)
    for id, name in pairs({ [501] = "Chillhowl", [502] = "Well of Sorrow" }) do
      Session.pullStart(session, id, name, fixtures.members(), 1100)
      Session.pullEnd(session, id, true, fixtures.members(), 1400)
    end
    ctx.session = session
    expect(Views.text(Views.raid(ctx))).toContain("All bosses are down")
  end)

  it("asks a player outside a group to join it", function()
    expect(Views.text(Views.raid(views.context(ns, { inGroup = false, members = {} })))).toContain(
      "Join the raid group"
    )
  end)
end)

describe("Views.raid groups", function()
  ---@return table ctx a raid whose plan seats Brakk and Mendra in group 1, Quill and Vexa in group 2
  local function raid()
    local ctx = views.context(ns, { inRaid = true })
    ctx.plan.bosses[1].g = { { 1, 2 }, { 3, 4 } }
    for index, member in ipairs(ctx.members) do
      member.index, member.group = index, index <= 3 and 1 or 2
    end
    return ctx
  end

  it("draws every member in the group the plan wants, and says where a misplaced one sits now", function()
    local blocks = Views.raid(raid())
    local text = Views.text(blocks)
    expect(text).toContain("Groups  1 to move")
    expect(text).toContain("Group 1  Brakk Stonehollow, Mendra Thornwick")
    expect(text).toContain("Group 2  Quill Greymantle (from 1), Vexa Nightbloom")
    expect(first(blocks, "groups").groups[2].seats[1]).toEqual({
      name = "Quill Greymantle",
      class = "WARLOCK",
      from = 1,
    })
    local sort = assert(views.button(blocks, "Sort the groups"))
    expect(sort.action).toEqual({ type = "sort", boss = 1 })
    expect(sort.style).toBe("primary")
  end)

  it("offers no sort when the groups are as planned, while one runs, or to a member", function()
    local ctx = raid()
    ctx.members[3].group = 2
    expect(Views.text(Views.raid(ctx))).toContain("Groups  As planned")
    expect(views.button(Views.raid(ctx), "Sort the groups")).toBeNil()
    ctx = raid()
    ctx.sorting = true
    expect(Views.text(Views.raid(ctx))).toContain("Groups  Sorting")
    expect(views.button(Views.raid(ctx), "Sort the groups")).toBeNil()
    ctx = raid()
    ctx.canLead = false
    expect(Views.text(Views.raid(ctx))).toContain("Groups  1 to move")
    expect(views.button(Views.raid(ctx), "Sort the groups")).toBeNil()
  end)

  it("shows no groups outside a raid, or for a plan without them", function()
    local ctx = raid()
    ctx.inRaid = false
    expect(first(Views.raid(ctx), "groups")).toBeNil()
    expect(first(Views.raid(views.context(ns, { inRaid = true })), "groups")).toBeNil()
  end)
end)
