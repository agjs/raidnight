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
    expect(Loot.announceStart("[Shard]", {})).toContain("no reserves")
    local many = {}
    for i = 1, 30 do
      many[i] = "Player" .. i
    end
    expect(Loot.announceStart("[Shard]", many)).toBe("[Shard] is reserved by 30 players. Those players: /roll now.")
  end)

  it("says who won, who tied, or that nobody rolled", function()
    expect(Loot.announceResult("[Shard]", { winners = { "Vexa" }, high = 71 })).toBe("Vexa wins [Shard] with 71.")
    expect(Loot.announceResult("[Shard]", { winners = { "Quill", "Vexa" }, high = 90 })).toContain("tied on 90")
    expect(Loot.announceResult("[Shard]", { winners = {}, high = 0 })).toBe("Nobody rolled for [Shard].")
  end)
end)
