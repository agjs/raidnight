local views = require("views")
local ns = loadAddon(views.FILES)
local Views = ns.module("UI.Views")

local TEST = { sample = true, here = 11, waiting = 2, loot = 0, held = {} }

describe("Views.build", function()
  it("builds the tab asked for", function()
    expect(Views.text(Views.build("report", views.context(ns)))).toContain("Nothing recorded yet")
  end)

  it("falls back to the raid tab for a tab it does not know", function()
    expect(Views.text(Views.build("nowhere", { plan = nil }))).toContain("No raid plan yet")
    expect(Views.text(Views.build("text", { plan = nil }))).toContain("No raid plan yet")
  end)

  it("marks the button the tour of test mode asks for, and no other", function()
    local members = require("fixtures").members()
    table.remove(members, 4)
    local tour = { free = false, step = 2, of = 10, text = "", target = "invite" }
    local blocks = Views.build("invites", views.context(ns, { members = members, testing = true, tour = tour }))
    expect(views.button(blocks, "Invite all 1").marked).toBe(true)
    expect(views.button(blocks, "Skip").marked).toBe(false) -- a button of a panel's row is looked at as well
    blocks = Views.build("invites", views.context(ns, { members = members }))
    expect(views.button(blocks, "Invite all 1").marked).toBeNil()
  end)
end)

describe("Views.tabs", function()
  ---@param ctx table
  ---@return string[]
  local function ids(ctx)
    local out = {}
    for index, tab in ipairs(Views.tabs(ctx)) do
      out[index] = tab.id
    end
    return out
  end

  it("gives a leader or an assistant five tabs, and a player without lead three", function()
    expect(ids(views.context(ns))).toEqual({ "raid", "invites", "loot", "report", "leader" })
    expect(ids(views.context(ns, { canLead = false }))).toEqual({ "raid", "loot", "report" })
  end)

  it("gives a player who is in no group yet the leader's tabs: they may be about to start one", function()
    expect(ids({ plan = nil, inGroup = false, canLead = false })).toEqual({
      "raid",
      "invites",
      "loot",
      "report",
      "leader",
    })
  end)

  it("does not build a leader's tab for a player without lead", function()
    local member = views.context(ns, { canLead = false, me = "Quill Greymantle" })
    expect(Views.text(Views.build("leader", member))).toContain("Quill \194\183 Ranged")
    expect(Views.text(Views.build("invites", member))).toContain("Your reserves")
  end)

  it("counts who is missing on the Invites tab and what waits on the Loot tab", function()
    local members = require("fixtures").members()
    table.remove(members, 4)
    local drops = { { id = 1, link = "link", name = "Thing" }, { id = 2, link = "link", name = "Other" } }
    local tabs = Views.tabs(views.context(ns, { members = members, drops = drops }))
    expect(tabs[2]).toEqual({ id = "invites", label = "Invites", icon = "tab-invites", count = 1 })
    expect(tabs[3].count).toBe(2)
    expect(tabs[1].count).toBeNil()
    expect(Views.tabs({ plan = nil, inGroup = false })[2].count).toBeNil()
  end)
end)

describe("Views.TABS", function()
  it("names a view for every tab, in the order they are drawn", function()
    local ids = {}
    for index, tab in ipairs(Views.TABS) do
      ids[index] = tab.id
      expect(type(Views[tab.id])).toBe("function")
    end
    expect(ids).toEqual({ "raid", "invites", "loot", "report", "leader", "test" })
  end)

  it("keeps the Test tab for a player who explores test mode freely", function()
    expect(Views.TABS[6].testOnly).toBe(true)
    expect(Views.text(Views.build("test", { plan = nil }))).toContain("No raid plan yet")
    local touring = views.context(ns, { testing = true, test = TEST, tour = { free = false, step = 1, of = 10 } })
    expect(Views.hasTestTab(touring)).toBe(false)
    expect(Views.text(Views.build("test", touring))).toContain("4 of 4 here")
    local exploring = views.context(ns, { testing = true, test = TEST, tour = { free = true, text = "" } })
    expect(Views.hasTestTab(exploring)).toBe(true)
    expect(Views.text(Views.build("test", exploring))).toContain("The raid  11 here, 2 to join")
  end)
end)

describe("Views.text", function()
  it("reads every kind of block, a label and its value two spaces apart", function()
    local skip = { text = "Skip" }
    local text = Views.text({
      { kind = "caption", text = "Groups", bar = { here = 3, of = 4 } },
      { kind = "caption", text = "The last raid night", status = { text = "Recording", tone = "green" } },
      { kind = "section", text = "Groups", note = "As planned", button = { text = "Sort the groups" } },
      { kind = "stats", items = { { label = "Kills", value = "1" } } },
      { kind = "line", label = "Your reserves", parts = { { text = "Shard" } }, pill = { text = "x2" } },
      { kind = "line", pill = { text = "3 to move" } },
      { kind = "line", parts = { { text = "Shard" } }, right = { text = "Vexa" } },
      {
        kind = "panel",
        text = "Not here yet",
        note = "2 not asked",
        button = { text = "Invite all 2" },
        rows = { { kind = "line", parts = { { text = "Vexa" } }, buttons = { skip } } },
        more = "1 more below",
      },
      { kind = "setting", text = "Hand out by itself", note = "Off", buttons = { { text = "On" }, { text = "Off" } } },
      {
        kind = "groups",
        groups = { { number = 2, seats = { { name = "Quill", from = 1 }, { name = "Vexa", you = true } } } },
      },
      { kind = "item", name = "Shard", link = "|cffa335ee[Shard]|r", claim = { { text = "Anyone may roll" } } },
      {
        kind = "item",
        name = "Blade",
        claim = { { text = "Reserved by Vexa" } },
        win = { { text = "Vexa wins" }, { text = "  71" } },
        extra = "Then Quill 40",
        warn = "Vexa is not in the raid.",
      },
      { kind = "timer", text = "Rolling", share = 0.5 },
      { kind = "tier", text = "Main spec", note = "first" },
      {
        kind = "rank",
        place = "1",
        parts = { { text = "Vexa" } },
        pills = { { text = "x2" }, { text = "Leading" } },
        note = "1 of 2 rolls",
        value = "71",
      },
      { kind = "line", parts = { { text = "Blade" } }, right = { { text = "Vexa" }, { text = " \194\183 roll" } } },
      { kind = "action", text = "Paste it.", buttons = { { text = "Copy the report" } } },
      { kind = "gap" },
    })
    expect(text).toBe(table.concat({
      "Groups",
      "3 of 4 here  1 missing",
      "The last raid night  Recording",
      "Groups  As planned",
      "Sort the groups",
      "Kills  1",
      "Your reserves  Shard x2",
      "3 to move",
      "Shard  Vexa",
      "Not here yet  2 not asked",
      "Invite all 2",
      "Vexa",
      "Skip",
      "1 more below",
      "Hand out by itself  Off",
      "On",
      "Off",
      "Group 2  Quill (from 1), Vexa (you)",
      "Shard",
      "Anyone may roll",
      "Blade",
      "Vexa wins  71",
      "Then Quill 40",
      "Vexa is not in the raid.",
      "Rolling",
      "Main spec  first",
      "1 Vexa x2 Leading 1 of 2 rolls  71",
      "Blade  Vexa \194\183 roll",
      "Paste it.",
      "Copy the report",
    }, "\n"))
  end)
end)
