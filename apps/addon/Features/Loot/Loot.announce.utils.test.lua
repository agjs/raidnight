local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Text/Text.colors.constants.lua",
  "Core/Text/Text.colors.constants.lua",
  "Core/Text/Text.utils.lua",
  "Core/Text/Text.names.utils.lua",
  "Core/Text/Text.chat.utils.lua",
  "Core/Text/Text.format.utils.lua",
  "Core/Text/Text.service.lua",
  "Core/Text/Text.names.utils.lua",
  "Core/Text/Text.chat.utils.lua",
  "Core/Text/Text.format.utils.lua",
  "Features/Loot/Loot.constants.lua",
  "Features/Loot/Loot.announce.utils.lua",
})
local Loot = ns.module("Features.Loot")

describe("Loot announcements", function()
  it("says who may roll", function()
    expect(Loot.announceStart("[Shard]", { "Quill", "Vexa" })).toBe(
      "[Shard] is reserved by Quill and Vexa. Those players: /roll now."
    )
    expect(Loot.announceStart("[Shard]", {})).toBe(
      "[Shard] has no reserves. Anyone who can use it: /roll for main spec, /roll 99 for off spec."
    )
    local many = {}
    for i = 1, 30 do
      many[i] = "Player" .. i
    end
    expect(Loot.announceStart("[Shard]", many)).toBe("[Shard] is reserved by 30 players. Those players: /roll now.")
  end)

  it("names a player with two reserves once, with x2, and says that every reserve is a roll", function()
    expect(Loot.announceStart("[Shard]", { "Vexa", "Quill", "Vexa" })).toBe(
      "[Shard] is reserved by Vexa x2 and Quill. Those players: /roll now, once for each reserve."
    )
    local many = {}
    for i = 1, 7 do
      many[i] = "Player" .. i
    end
    many[8] = "Player1"
    expect(Loot.announceStart("[Shard]", many)).toBe(
      "[Shard] is reserved by 7 players. Those players: /roll now, once for each reserve."
    )
    expect(Loot.announceStart("[Shard]", nil)).toContain("no reserves")
  end)

  it("says who won, who tied, or that nobody rolled", function()
    expect(Loot.announceResult("[Shard]", { winners = { "Vexa" }, high = 71 })).toBe("Vexa wins [Shard] with 71.")
    expect(Loot.announceResult("[Shard]", { winners = { "Quill", "Vexa" }, high = 90 })).toContain("tied on 90")
    expect(Loot.announceResult("[Shard]", { winners = {}, high = 0 })).toBe("Nobody rolled for [Shard].")
  end)

  it("says so when the item was won with an off-spec roll", function()
    expect(Loot.announceResult("[Shard]", { winners = { "Odo" }, high = 40, tier = "off" })).toBe(
      "Odo wins [Shard] with 40 (off spec)."
    )
    expect(Loot.announceResult("[Shard]", { winners = { "Odo", "Vexa" }, high = 40, tier = "off" })).toBe(
      "Odo and Vexa tied on 40 (off spec) for [Shard]. Those players: /roll again."
    )
    expect(Loot.announceResult("[Shard]", { winners = { "Vexa" }, high = 71, tier = "main" })).toBe(
      "Vexa wins [Shard] with 71."
    )
  end)
end)
