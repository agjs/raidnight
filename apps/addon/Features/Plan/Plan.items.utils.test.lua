local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Plan/" }))
local Items = ns.module("Features.Plan.Items")

describe("Plan items", function()
  it("reads reserves, held items and sales, and names an item that has no name", function()
    local items = Items.read({ reserves = { { i = 5, p = { 1 } } }, holds = { { i = 6, n = "Crown", p = 1 } } }, 1)
    expect(items).toEqual({
      reserves = { { i = 5, n = "Item 5", p = { 1 } } },
      holds = { { i = 6, n = "Crown", p = 1 } },
      sales = {},
    })
  end)

  it("says which list cannot be read", function()
    expect(select(2, Items.read({ holds = { {} } }, 1))).toContain("held items")
    expect(select(2, Items.read({ sales = { { i = 1, g = -1 } } }, 1))).toContain("for sale")
    local many = {}
    for i = 1, 801 do
      many[i] = { i = i, p = {} }
    end
    expect(select(2, Items.read({ reserves = many }, 1))).toContain("too many reserves")
  end)

  it("keeps a player who reserved an item twice as two reserves, and still names one player for a held item", function()
    local items = Items.read({ reserves = { { i = 5, n = "Shard", p = { 2, 1, 2 } } } }, 2)
    expect(items.reserves).toEqual({ { i = 5, n = "Shard", p = { 2, 1, 2 } } })
    expect(select(2, Items.read({ reserves = { { i = 5, p = { 3, 3 } } } }, 2))).toContain("not in it")
    expect(select(2, Items.read({ holds = { { i = 6, p = { 1, 1 } } } }, 2))).toContain("not in it")
  end)
end)
