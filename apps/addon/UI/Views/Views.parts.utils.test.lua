local views = require("views")
local ns = loadAddon(views.FILES)
local Parts = ns.module("UI.Views.Parts")

---@param count integer
---@return table[]
local function people(count)
  local all = {
    { name = "Brakk Stonehollow", class = "WARRIOR" },
    { name = "Mendra Thornwick", class = "PRIEST" },
    { name = "Quill Greymantle", class = "WARLOCK" },
    { name = "Vexa Nightbloom", class = "ROGUE" },
    { name = "Hollow Ashfall", class = "MAGE" },
  }
  local out = {}
  for i = 1, count do
    out[i] = all[i]
  end
  return out
end

describe("Parts.people", function()
  it("joins names as a sentence does", function()
    expect(Parts.text(Parts.people(people(0)))).toBe("")
    expect(Parts.text(Parts.people(people(1)))).toBe("Brakk Stonehollow")
    expect(Parts.text(Parts.people(people(2)))).toBe("Brakk Stonehollow and Mendra Thornwick")
    expect(Parts.text(Parts.people(people(3)))).toBe("Brakk Stonehollow, Mendra Thornwick and Quill Greymantle")
  end)

  it("never lists more than three names: the rest are counted", function()
    expect(Parts.text(Parts.people(people(5)))).toBe("Brakk Stonehollow, Mendra Thornwick, Quill Greymantle and 2 more")
    expect(Parts.text(Parts.people(people(5), 2))).toBe("Brakk Stonehollow, Mendra Thornwick and 3 more")
  end)

  it("keeps each name's class, and marks what joins them as quiet text", function()
    local parts = Parts.people(people(2))
    expect(parts[1]).toEqual({ text = "Brakk Stonehollow", class = "WARRIOR" })
    expect(parts[2]).toEqual({ text = " and ", tone = "muted" })
    expect(parts[3]).toEqual({ text = "Mendra Thornwick", class = "PRIEST" })
  end)
end)

describe("Parts.short", function()
  it("gives the same people by their first names", function()
    expect(Parts.short(people(2))).toEqual({
      { name = "Brakk", class = "WARRIOR" },
      { name = "Mendra", class = "PRIEST" },
    })
  end)
end)

describe("Parts.named", function()
  it("finds a player's class in the plan, then in the group, and gives the bare name otherwise", function()
    local ctx = views.context(ns)
    ctx.members[5] = { name = "Kaja Wildmane", class = "HUNTER" }
    expect(Parts.named(ctx, "Vexa Nightbloom")).toEqual({ name = "Vexa Nightbloom", class = "ROGUE" })
    expect(Parts.named(ctx, "Kaja Wildmane")).toEqual({ name = "Kaja Wildmane", class = "HUNTER" })
    expect(Parts.named(ctx, "Nobody Here")).toEqual({ name = "Nobody Here" })
    expect(Parts.named({ members = {} }, "Vexa Nightbloom")).toEqual({ name = "Vexa Nightbloom" })
    expect(Parts.allNamed(ctx, { "Vexa Nightbloom" })).toEqual({ { name = "Vexa Nightbloom", class = "ROGUE" } })
  end)
end)

describe("Parts.join", function()
  it("appends parts and gives the first list back", function()
    local parts = { Parts.say("Held for ", "muted") }
    expect(Parts.join(parts, { { text = "Mendra" } })).toBe(parts)
    expect(Parts.text(parts)).toBe("Held for Mendra")
    expect(Parts.text(nil)).toBe("")
  end)
end)
