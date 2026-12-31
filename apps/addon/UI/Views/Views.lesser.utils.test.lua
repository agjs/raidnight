local views = require("views")
local ns = loadAddon(views.FILES)
local Views = ns.module("UI.Views")
local actions = views.actions

describe("Views.lesser", function()
  local ring = { id = 18001, name = "Band of the Deep", quality = 3 }
  local cloak = { id = 18002, name = "Mossy Cloak", quality = 2 }

  local function lesser(overrides)
    local ctx = { lesser = { ring, cloak } }
    for key, value in pairs(overrides or {}) do
      ctx[key] = value
    end
    local blocks = {}
    ctx = views.context(ns, ctx)
    if not Views.lesserPicker(blocks, ctx) then
      Views.lesser(blocks, ctx)
    end
    return blocks
  end

  it("adds nothing when the open loot holds no such item", function()
    expect(lesser({ lesser = {} })).toEqual({})
    expect(lesser({ lesser = false })).toEqual({})
  end)

  it("lists each item in the colour of its quality, with a button to keep it and one to pick a player", function()
    local blocks = lesser()
    expect(blocks[1].text).toBe("Blue and green \194\183 2")
    local all = { text = "Give all 2 to me", action = { type = "giveAllToMe" }, style = "primary" }
    expect(blocks[1].button).toEqual(all)
    local first, second = blocks[1].rows[1], blocks[1].rows[2]
    expect(first.parts).toEqual({ { text = "Band of the Deep", tone = "rare" }, { text = "   rare", tone = "dim" } })
    expect(second.parts[1]).toEqual({ text = "Mossy Cloak", tone = "uncommon" })
    expect(first.item).toEqual({ id = 18001, name = "Band of the Deep" })
    expect(first.buttons[1]).toEqual({ text = "Give to\226\128\166", action = { type = "pick", item = 18001 } })
    expect(first.buttons[2].action).toEqual({ type = "giveTo", item = 18001 })
    expect(actions(blocks)).toEqual({ "giveAllToMe", "pick", "giveTo", "pick", "giveTo" })
  end)

  it("shows the raid's members to pick from in place of the list, each with a button that gives", function()
    local blocks = lesser({ picking = 18002 })
    expect(#blocks).toBe(1)
    expect(blocks[1].text).toBe("Give Mossy Cloak to")
    expect(blocks[1].button).toEqual({ text = "Cancel", action = { type = "pick" } })
    expect(#blocks[1].rows).toBe(4)
    expect(blocks[1].rows[1].parts).toEqual({ { text = "Brakk Stonehollow", class = "WARRIOR" } })
    expect(blocks[1].rows[1].tile).toBe("WARRIOR")
    expect(blocks[1].rows[1].buttons[1].action).toEqual({ type = "giveTo", item = 18002, name = "Brakk Stonehollow" })
    expect(blocks[1].wheel).toBeNil()
  end)

  it("pages a raid that is longer than the list, with the mouse wheel", function()
    local members = {}
    for number = 1, Views.MEMBER_ROWS + 3 do
      members[number] = { name = "Player" .. number, class = "MAGE", online = true }
    end
    local top = lesser({ picking = 18001, members = members })[1]
    expect(#top.rows).toBe(Views.MEMBER_ROWS)
    expect(top.more).toBe("3 more below")
    expect(top.wheel).toBe("members")
    local last = lesser({ picking = 18001, members = members, paged = { members = 99 } })[1]
    expect(last.rows[1].parts[1].text).toBe("Player4")
    expect(last.more).toBe("3 more above")
  end)

  it("goes back to the list when the item that was being given is gone", function()
    expect(lesser({ picking = 999 })[1].text).toBe("Blue and green \194\183 2")
  end)

  it("shows nothing but the list to pick from on the Loot tab, under its first line", function()
    local shard = { id = 17064, name = "Shard of the Scale" }
    local blocks = Views.loot(views.context(ns, { drops = { shard }, lesser = { ring, cloak }, picking = 18001 }))
    expect(#blocks).toBe(2)
    expect(blocks[1].kind).toBe("caption")
    expect(blocks[2].text).toBe("Give Band of the Deep to")
  end)
end)
