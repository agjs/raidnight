local fixtures = require("fixtures")
local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Session = ns.module("UI.Views"), ns.module("Features.Session")

---@param overrides table?
---@return table ctx a raid that is at Chillhowl, with Brakk (a tank) leading
local function raid(overrides)
  local ctx = views.context(ns, { inRaid = true, me = "Brakk Stonehollow" })
  ctx.plan.bosses[1].n, ctx.plan.bosses[2].n = "Chillhowl", "Well of Sorrow"
  ctx.index = ns.module("Features.Plan").index(ctx.plan)
  for key, value in pairs(overrides or {}) do
    ctx[key] = value
  end
  return ctx
end

---@param blocks table[]
---@param number integer
---@return string[] labels the roles a panel is about, in order
local function labels(blocks, number)
  local out, seen = {}, 0
  for _, block in ipairs(blocks) do
    seen = seen + (block.kind == "panel" and 1 or 0)
    if block.kind == "panel" and seen == number then
      for _, row in ipairs(block.rows) do
        out[#out + 1] = row.label ~= "" and row.label or nil
      end
    end
  end
  return out
end

describe("Views.raidPages", function()
  it("starts on the groups, with the switch to the bosses above them", function()
    local blocks = Views.build("raid", raid())
    expect(blocks[1].kind).toBe("switch")
    expect(blocks[1].buttons[1]).toEqual({
      text = "Groups",
      action = { type = "raidPage", page = "groups" },
      style = "on",
    })
    expect(blocks[1].buttons[2].style).toBe("off")
    expect(blocks[2].text:sub(1, 6)).toBe("Groups")
  end)

  it("opens the bosses for anyone, also without a plan or a group", function()
    local blocks = Views.build("raid", { plan = nil, raidPage = "bosses" })
    expect(blocks[1].buttons[2].style).toBe("on")
    expect(Views.text(blocks)).toContain("The Barrow Deeps \194\183 boss 1 of 9\nChillhowl")
  end)

  it("shows the groups while the tour asks for them to be sorted", function()
    local tour = { step = 2, of = 5, note = "", text = "", tab = "raid", target = "sort", free = false }
    local blocks = Views.build("raid", raid({ raidPage = "bosses", testing = true, tour = tour }))
    expect(blocks[1].buttons[1].style).toBe("on")
  end)
end)

describe("Views.bosses", function()
  it("opens on the raid's next boss, and moves on with the raid", function()
    local ctx = raid()
    expect(Views.bosses(ctx)[2].text).toBe("Chillhowl")
    ctx.session = Session.new("raid-1", 1000)
    Session.pullStart(ctx.session, 501, "Chillhowl", fixtures.members(), 1100)
    Session.pullEnd(ctx.session, 501, true, fixtures.members(), 1400)
    expect(Views.bosses(ctx)[2].text).toBe("Well of Sorrow")
  end)

  it("keeps the boss the player picked until the raid moves on", function()
    local ctx = raid({ pickedBoss = { boss = "the-wild-king", at = "chillhowl" } })
    expect(Views.text(Views.bosses(ctx))).toContain("Hyjal Summit \194\183 boss 13 of 13\nThe Wild King")
    ctx.pickedBoss.at = "amethrax"
    expect(Views.bosses(ctx)[2].text).toBe("Chillhowl")
  end)

  it("puts the player's own role first, then what everyone does, then the others", function()
    local blocks = Views.bosses(raid())
    expect(labels(blocks, 2)).toEqual({ "You, tank", "Everyone" })
    expect(labels(blocks, 3)).toEqual({ "Healers", "Melee", "Ranged" })
    blocks = Views.bosses(raid({ me = "Kaja Wildmane" })) -- the plan does not know them
    expect(labels(blocks, 2)).toEqual({ "Everyone" })
    expect(labels(blocks, 3)).toEqual({ "Tanks", "Healers", "Melee", "Ranged" })
  end)

  it("says what the fight is about before anything else, and where raids fail at it", function()
    local story = Views.bosses(raid())[3]
    expect(story.text).toBe("What this fight is about")
    expect(#story.rows).toBe(2)
    expect(Views.text({ story })).toContain("It is all about one long cast. About every 50 seconds Frigid Squall pulls")
    expect(story.rows[1].label).toBeNil()
    expect(story.rows[1].parts[2].spell.id).toBe(1302882)
    expect(story.rows[2].label).toBe("Where raids fail")
  end)

  it("makes a link of each ability a line speaks of", function()
    local parts = Views.bosses(raid())[4].rows[4].parts -- what everyone does, after the three lines of the tanks
    expect(parts[1].text).toBe("Frigid Squall")
    expect(parts[1].tone).toBe("spell")
    expect(parts[1].spell.id).toBe(1302882)
    expect(parts[2]).toEqual({ text = ": run past 20 yards", tone = "ivory" })
  end)

  it("lists every boss under the name of its raid, with the open one marked", function()
    local choices = Views.bosses(raid())[2].choices
    expect(#choices).toBe(26)
    expect(choices[1]).toEqual({ text = "The Barrow Deeps" })
    expect(choices[2]).toEqual({
      text = "Chillhowl",
      action = { type = "boss", boss = "chillhowl", at = "chillhowl" },
      chosen = true,
    })
    expect(choices[3].chosen).toBe(false)
    expect(choices[26].text).toBe("Onyxia")
  end)

  it("steps to the boss before and after, and stops at both ends", function()
    local blocks = Views.bosses(raid())
    expect(views.button(blocks, "Previous").disabled).toBe(true)
    expect(views.button(blocks, "Next").action.boss).toBe("elder-tangleclaw")
    blocks = Views.bosses(raid({ pickedBoss = { boss = "onyxia", at = "chillhowl" } }))
    expect(views.button(blocks, "Previous").action.boss).toBe("the-wild-king")
    expect(views.button(blocks, "Next").disabled).toBe(true)
  end)

  it("lets only the leader and the assistants of a group share it", function()
    local share = assert(views.button(Views.bosses(raid()), "Share to chat"))
    expect(share.action).toEqual({ type = "shareBoss", boss = "chillhowl" })
    expect(share.style).toBe("primary")
    expect(views.button(Views.bosses(raid({ canLead = false })), "Share to chat")).toBeNil()
    expect(views.button(Views.bosses(raid({ inGroup = false })), "Share to chat")).toBeNil()
  end)
end)
