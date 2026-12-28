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
    local blocks = Views.build("raid", views.context(ns, { members = members, testing = true, tour = tour }))
    expect(views.button(blocks, "Invite").marked).toBe(true)
    expect(views.button(blocks, "Paste a newer plan").marked).toBe(false)
    blocks = Views.build("raid", views.context(ns, { members = members }))
    expect(views.button(blocks, "Invite").marked).toBeNil()
  end)
end)

describe("Views.TABS", function()
  it("names a view for every tab, in the order they are drawn", function()
    local ids = {}
    for index, tab in ipairs(Views.TABS) do
      ids[index] = tab.id
      expect(type(Views[tab.id])).toBe("function")
    end
    expect(ids).toEqual({ "raid", "loot", "report", "test" })
  end)

  it("keeps the Test tab for a player who explores test mode freely", function()
    expect(Views.TABS[4].testOnly).toBe(true)
    expect(Views.text(Views.build("test", { plan = nil }))).toContain("No raid plan yet")
    local touring = views.context(ns, { testing = true, test = TEST, tour = { free = false, step = 1, of = 10 } })
    expect(Views.hasTestTab(touring)).toBe(false)
    expect(Views.text(Views.build("test", touring))).toContain("Next boss")
    local exploring = views.context(ns, { testing = true, test = TEST, tour = { free = true, text = "" } })
    expect(Views.hasTestTab(exploring)).toBe(true)
    expect(Views.text(Views.build("test", exploring))).toContain("The raid  11 here, 2 to join")
  end)
end)

describe("Views.text", function()
  it("reads every kind of block, a label and its value two spaces apart", function()
    local text = Views.text({
      { kind = "hero", label = "Next boss", text = "Chillhowl", note = "4 of 4 here" },
      { kind = "section", text = "Groups", note = "As planned", button = { text = "Sort the groups" } },
      { kind = "stats", items = { { label = "Kills", value = "1" } } },
      { kind = "line", label = "1 missing", parts = { { text = "Vexa" }, { text = " and more" } } },
      { kind = "line", parts = { { text = "Shard" } }, right = { text = "Vexa" } },
      { kind = "groups", groups = { { number = 2, seats = { { name = "Quill", from = 1 }, { name = "Vexa" } } } } },
      { kind = "item", link = "|cffa335ee[Shard]|r", claim = { { text = "Anyone may roll" } } },
      { kind = "action", text = "Paste it.", buttons = { { text = "Copy the report" } } },
      { kind = "gap" },
    })
    expect(text).toBe(table.concat({
      "Next boss  Chillhowl",
      "4 of 4 here",
      "Groups  As planned",
      "Sort the groups",
      "Kills  1",
      "1 missing  Vexa and more",
      "Shard  Vexa",
      "Group 2  Quill (from 1), Vexa",
      "[Shard]",
      "Anyone may roll",
      "Paste it.",
      "Copy the report",
    }, "\n"))
  end)
end)
