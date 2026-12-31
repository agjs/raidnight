local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Plan = ns.module("UI.Views"), ns.module("Features.Plan")
local actions = views.actions

-- A member's context: Quill in a raid of four, with the groups as they are.
---@param change fun(raw: table)?
---@param overrides table?
---@return table ctx
local function member(change, overrides)
  local raw = fixtures.rawPlan()
  if change then
    change(raw)
  end
  local plan = assert(Plan.read(raw))
  local ctx = views.context(ns, { plan = plan, index = Plan.index(plan), canLead = false, inRaid = true })
  ctx.me = "Quill Greymantle"
  for index, one in ipairs(ctx.members) do
    one.index, one.group = index, index <= 2 and 1 or 2
  end
  for key, value in pairs(overrides or {}) do
    ctx[key] = value
  end
  return ctx
end

describe("Views.playerRaid", function()
  it("starts with who the player is, and how many of the raid are here", function()
    local blocks = Views.raid(member())
    expect(blocks[1]).toEqual({ kind = "caption", text = "Quill \194\183 Ranged", bar = { here = 4, of = 4 } })
    expect(actions(blocks)).toEqual({})
  end)

  it("lists the player's reserves, each with the boss that drops it when the plan says which", function()
    local blocks = Views.raid(member(function(raw)
      raw.reserves[1].b = 2
      raw.reserves[3] = { i = 17100, n = "Ring of the Well", p = { 3 } }
    end))
    local rows = blocks[2].rows
    expect(blocks[2].kind).toBe("panel")
    expect(#rows).toBe(2)
    expect(rows[1].label).toBe("Your reserves")
    expect(rows[1].parts).toEqual({
      { text = "Shard of the Scale", tone = "epic" },
      { text = " \194\183 Well of Sorrow", tone = "muted" },
    })
    expect(rows[1].item).toEqual({ id = 17064, name = "Shard of the Scale" }) -- the game's tooltip on hover
    expect(rows[1].pill).toBeNil()
    expect(rows[2].label).toBe("")
    expect(rows[2].parts).toEqual({ { text = "Ring of the Well", tone = "epic" } })
  end)

  it("marks an item both reserves are on, and shows two items as two lines", function()
    local double = Views.raid(member(function(raw)
      raw.reserves[1].x = { 3 }
    end))
    expect(#double[2].rows).toBe(1)
    expect(double[2].rows[1].pill).toEqual({ text = "\195\1512" })
    expect(Views.text(double)).toContain("Your reserves  Shard of the Scale \195\1512")
  end)

  it("says what is held for the player and which bosses they sit out, only when there is something to say", function()
    local text = Views.text(Views.raid(member()))
    expect(text:find("Held for you", 1, true)).toBeNil()
    expect(text:find("You sit out", 1, true)).toBeNil()
    local vexa = member(nil, { me = "Vexa Nightbloom" })
    expect(Views.text(Views.raid(vexa))).toContain("You sit out  Well of Sorrow")
    local mendra = member(function(raw)
      raw.holds[1].b = 1
    end, { me = "Mendra Thornwick" })
    local held = Views.text(Views.raid(mendra))
    expect(held).toContain("Your reserves  None in this plan")
    expect(held).toContain("Held for you  Crown of Frost \194\183 Chillhowl")
  end)

  it("shows the groups as they are in the raid right now, with the player's own seat marked", function()
    local blocks = Views.raid(member())
    local text = Views.text(blocks)
    expect(text).toContain("Groups  As they are in the raid right now")
    expect(text).toContain("Group 1  Brakk Stonehollow, Mendra Thornwick")
    expect(text).toContain("Group 2  Quill Greymantle (you), Vexa Nightbloom")
    local seats = blocks[#blocks].groups[2].seats
    expect(seats[1]).toEqual({ name = "Quill Greymantle", class = "WARLOCK", role = "damage", you = true })
    expect(seats[2].you).toBeNil()
  end)

  it("tells a player who is not in the plan, or not in a raid, what is missing", function()
    local stranger = member(nil, { me = "Kaja Wildmane" })
    expect(Views.raid(stranger)[1].text).toBe("The Barrow Deeps")
    expect(Views.text(Views.raid(stranger))).toContain("You are not in this plan")
    local alone = member(nil, { inGroup = false, inRaid = false, members = {} })
    expect(Views.raid(alone)[1].bar).toBeNil()
    expect(Views.text(Views.raid(alone))).toContain("Join the raid group to see the groups.")
    expect(Views.text(Views.raid(member(nil, { inRaid = false })))).toContain("this is a party")
  end)
end)
