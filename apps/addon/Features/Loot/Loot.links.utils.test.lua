local fixtures = require("fixtures")
local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Features/Loot/Loot.constants.lua",
  "Features/Loot/Loot.links.utils.lua",
})
local Loot = ns.module("Features.Loot")

local shard = fixtures.link(17064, "Shard of the Scale")

describe("Loot links", function()
  it("reads the item id and name from a link", function()
    expect(Loot.itemId(shard)).toBe(17064)
    expect(Loot.itemName(shard)).toBe("Shard of the Scale")
    expect(Loot.itemId("item:42:0:0")).toBe(42)
    expect(Loot.itemId("hello")).toBeNil()
    expect(Loot.itemId(nil)).toBeNil()
  end)
end)

describe("Loot.linkQuality", function()
  it("reads the quality from a link's color, in both forms the game writes", function()
    expect(Loot.linkQuality(shard)).toBe(4)
    expect(Loot.linkQuality("|cff1eff00|Hitem:5:0|h[Thing]|h|r")).toBe(2)
    expect(Loot.linkQuality("|cnIQ5:|Hitem:5:0|h[Thing]|h|r")).toBe(5)
    expect(Loot.linkQuality("|cff123456|Hitem:5:0|h[Thing]|h|r")).toBeNil()
    expect(Loot.linkQuality("plain")).toBeNil()
    expect(Loot.linkQuality(nil)).toBeNil()
  end)
end)
