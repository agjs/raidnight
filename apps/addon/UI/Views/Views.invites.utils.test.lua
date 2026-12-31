local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Plan = ns.module("UI.Views"), ns.module("Features.Plan")
local actions = views.actions

-- A leader with nobody else in the group yet.
---@param overrides table?
---@return table[] blocks
local function invites(overrides)
  local ctx = { members = {}, inGroup = true }
  for key, value in pairs(overrides or {}) do
    ctx[key] = value
  end
  return Views.invites(views.context(ns, ctx))
end

-- A plan whose first boss needs twelve players.
---@return table ctx
local function large()
  local raw = fixtures.rawPlan()
  raw.bosses[1]["in"] = {}
  for number = 1, 12 do
    raw.players[number] = { id = "c-" .. number, n = "Player" .. number, c = "MAGE", r = "ranged" }
    raw.bosses[1]["in"][number] = number
  end
  raw.bosses[2]["in"], raw.reserves, raw.holds = { 1 }, {}, {}
  local plan = assert(Plan.read(raw))
  return views.context(ns, { plan = plan, index = Plan.index(plan), members = {} })
end

describe("Views.invites", function()
  it("starts with the raid and how many of the boss's players are here", function()
    local members = fixtures.members()
    table.remove(members, 4)
    local blocks = invites({ members = members })
    expect(blocks[1]).toEqual({
      kind = "caption",
      text = "The Barrow Deeps \194\183 4 players",
      bar = { here = 3, of = 4 },
    })
  end)

  it("lists who is not here, one line each with Skip, and invites them all with one button", function()
    local blocks = invites()
    local panel = blocks[2]
    expect(panel.text).toBe("Not here yet \194\183 4")
    expect(panel.button.text).toBe("Invite all 4")
    expect(panel.button.style).toBe("primary")
    expect(#panel.button.action.names).toBe(4)
    expect(#panel.rows).toBe(4)
    expect(panel.rows[2]).toEqual({
      kind = "line",
      tile = "PRIEST",
      parts = { { text = "Mendra Thornwick", class = "PRIEST" } },
      role = "healer",
      buttons = { { text = "Skip", action = { type = "skip", name = "Mendra Thornwick" } } },
    })
    expect(Views.text(blocks):find("Skipped", 1, true)).toBeNil()
    expect(panel.wheel).toBeNil()
  end)

  it("leaves a skipped player out of the invite and the count, and offers to invite them again", function()
    local skipped = { ["Mendra Thornwick"] = true, ["Hollow Ashfall"] = true } -- Hollow does not play this boss
    local blocks = invites({ skipped = skipped })
    expect(blocks[2].text).toBe("Not here yet \194\183 3")
    expect(views.button(blocks, "Invite all 3").action.names).toEqual({
      "Brakk Stonehollow",
      "Quill Greymantle",
      "Vexa Nightbloom",
    })
    expect(blocks[3].text).toBe("Skipped \194\183 1")
    expect(blocks[3].note).toBe("Left out of \226\128\156Invite all\226\128\157 for tonight")
    expect(views.button(blocks, "Invite again").action).toEqual({ type = "unskip", name = "Mendra Thornwick" })
    expect(Views.text(blocks):find("Hollow", 1, true)).toBeNil()
    expect(blocks[1].bar).toEqual({ here = 0, of = 4 }) -- a skipped player is still missing
  end)

  it("has no invite button once every missing player is skipped, or once everyone is here", function()
    local members = fixtures.members()
    table.remove(members, 4)
    local blocks = invites({ members = members, skipped = { ["Vexa Nightbloom"] = true } })
    expect(blocks[2].button).toBeNil()
    expect(Views.text(blocks)).toContain("Not here yet \194\183 0\nEveryone else is here.")
    expect(actions(blocks)).toEqual({ "unskip" })
    local full = invites({ members = fixtures.members() })
    expect(Views.text(full)).toContain("Everyone who plays this boss is here.")
    expect(actions(full)).toEqual({})
  end)

  it("shows seven of a long list, pages it with the mouse wheel, and counts the rest", function()
    local ctx = large()
    local panel = Views.invites(ctx)[2]
    expect(#panel.rows).toBe(7)
    expect(panel.more).toBe("5 more below")
    expect(panel.wheel).toBe("invites")
    expect(#panel.button.action.names).toBe(12) -- the button invites all of them, shown or not
    ctx.paged = { invites = 2 }
    panel = Views.invites(ctx)[2]
    expect(panel.rows[1].parts[1].text).toBe("Player3")
    expect(panel.more).toBe("3 more below")
    ctx.paged = { invites = 99 } -- never past the end
    panel = Views.invites(ctx)[2]
    expect(panel.rows[7].parts[1].text).toBe("Player12")
    expect(panel.more).toBe("5 more above")
  end)

  it("names nobody when no boss is left, and asks for a plan when there is none", function()
    local raw = fixtures.rawPlan()
    raw.bosses = {}
    local plan = assert(Plan.read(raw))
    local blocks = Views.invites(views.context(ns, { plan = plan, index = Plan.index(plan), members = {} }))
    expect(blocks[1].text).toBe("The Barrow Deeps \194\183 5 players")
    expect(Views.text(blocks)).toContain("This plan has no bosses")
    expect(Views.text(Views.invites({ plan = nil }))).toContain("No raid plan yet")
  end)
end)
