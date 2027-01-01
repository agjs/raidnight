local fixtures = require("fixtures")
local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Features/Loot/Loot.constants.lua",
  "Features/Loot/Loot.links.utils.lua",
  "Features/LootDesk/LootDesk.drops.utils.lua",
})
local Drops = ns.module("Features.LootDesk.drops")

---@param id integer
---@param quality integer
---@return table
local function slot(id, quality)
  return { link = fixtures.link(id, "Thing " .. id), quality = quality }
end

---@param planned table<integer, table>
---@return fun(id: integer): table
local function plan(planned)
  return function(id)
    return planned[id] or { reserved = {} }
  end
end

---@param entry RaidNightLootSlot|table
---@return integer
local function quality(entry)
  return entry.quality
end

describe("the desk's drops", function()
  it("keeps epics and whatever the plan names, and nothing else", function()
    local planned = { [2] = { reserved = { "Quill" } }, [3] = { reserved = {}, heldFor = "Vexa" } }
    planned[4] = { reserved = {}, price = 500 }
    local slots = { slot(1, 4), slot(2, 1), slot(3, 1), slot(4, 1), slot(5, 3), { link = "money" } }
    local drops, dropped = Drops.pick(slots, plan(planned), quality, 4)
    local ids = {}
    for i = 1, #drops do
      ids[i] = drops[i].id
    end
    expect(ids).toEqual({ 1, 2, 3, 4 })
    expect(dropped[5]).toBeNil()
    expect(drops[1].name).toBe("Thing 1")
    expect(Drops.find(drops, 3).id).toBe(3)
    expect(Drops.find(drops, 5)).toBeNil()
  end)

  it("forgets the rolls of an earlier boss but not the one going on", function()
    local results = { [1] = "a", [2] = "b", [3] = "c" }
    Drops.forgetEarlier(results, { [1] = true }, 3)
    expect(results).toEqual({ [1] = "a", [3] = "c" })
  end)
end)

describe("Drops.waiting", function()
  local drops = {
    { id = 1, link = "one", name = "One" },
    { id = 2, link = "two", name = "Two" },
    { id = 1, link = "one", name = "One" },
  }

  it("takes one copy off the list for each award made since the drops were seen", function()
    local awards = { { i = 1, t = 90 }, { i = 1, t = 120 }, { i = 3, t = 130 } }
    expect(Drops.waiting(drops, awards, 100)).toEqual({ drops[2], drops[3] })
    expect(Drops.waiting(drops, { { i = 1, t = 100 }, { i = 1, t = 101 }, { i = 2, t = 102 } }, 100)).toEqual({})
  end)

  it("lets everything wait when nothing was handed out, or when the drops are from before a reload", function()
    expect(Drops.waiting(drops, {}, 100)).toEqual(drops)
    expect(Drops.waiting(drops, { { i = 1, t = 120 } }, nil)).toBe(drops)
  end)
end)

describe("Drops.lesser", function()
  it("keeps the uncommon and rare items the plan says nothing about", function()
    local planned = { [2] = { reserved = { "Quill" } }, [6] = { reserved = {}, price = 5 } }
    local slots = { slot(1, 4), slot(2, 3), slot(3, 3), slot(4, 2), slot(5, 1), slot(6, 2), { link = "money" } }
    local lesser = Drops.lesser(slots, plan(planned), quality, 2, 4)
    expect(#lesser).toBe(2)
    expect(lesser[1]).toEqual({ id = 3, link = slots[3].link, name = "Thing 3", quality = 3 })
    expect(lesser[2].id).toBe(4)
    expect(lesser[2].quality).toBe(2)
    expect(Drops.lesser({}, plan({}), quality, 2, 4)).toEqual({})
  end)
end)
