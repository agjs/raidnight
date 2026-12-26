local views = require("views")
local ns = loadAddon(views.FILES)
local Views = ns.module("UI.Views")

describe("Views.build", function()
  it("builds the tab asked for", function()
    expect(Views.text(Views.build("report", views.context(ns)))).toContain("Nothing recorded yet")
  end)

  it("falls back to the raid tab for a tab it does not know", function()
    expect(Views.text(Views.build("nowhere", { plan = nil }))).toContain("No raid plan yet")
  end)
end)

describe("Views.TABS", function()
  it("names a view for every tab, in the order they are drawn", function()
    local ids = {}
    for index, tab in ipairs(Views.TABS) do
      ids[index] = tab.id
      expect(type(Views[tab.id])).toBe("function")
    end
    expect(ids).toEqual({ "raid", "loot", "report" })
  end)
end)
