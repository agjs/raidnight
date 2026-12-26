local fixtures = require("fixtures")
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
  "Features/Loot/Loot.links.utils.lua",
  "Features/Loot/Loot.messages.utils.lua",
})
local Loot = ns.module("Features.Loot")

local patterns = Loot.patterns({
  roll = "%s rolls %d (%d-%d)",
  loot = { "%s receives loot: %sx%d.", "%s receives loot: %s." },
  selfLoot = { "You receive loot: %sx%d.", "You receive loot: %s." },
})
local shard = fixtures.link(17064, "Shard of the Scale")

describe("Loot chat messages", function()
  it("reads a roll", function()
    expect(Loot.parseRoll(patterns, "Brakk rolls 87 (1-100)")).toEqual({
      name = "Brakk",
      roll = 87,
      low = 1,
      high = 100,
    })
    expect(Loot.parseRoll(patterns, "Brakk Stonehollow rolls 5 (1-10)").name).toBe("Brakk Stonehollow")
    expect(Loot.parseRoll(patterns, "Brakk has gone offline.")).toBeNil()
    expect(Loot.parseRoll(patterns, nil)).toBeNil()
  end)

  it("reads who received an item", function()
    expect(Loot.parseLoot(patterns, "Quill receives loot: " .. shard .. ".")).toEqual({ name = "Quill", link = shard })
    expect(Loot.parseLoot(patterns, "You receive loot: " .. shard .. ".")).toEqual({ self = true, link = shard })
    expect(Loot.parseLoot(patterns, "Quill receives loot: " .. shard .. "x2.").name).toBe("Quill")
  end)

  it("ignores other messages, and loot lines without an item link", function()
    expect(Loot.parseLoot(patterns, "Quill receives loot: some gold.")).toBeNil()
    expect(Loot.parseLoot(patterns, "Quill creates: " .. shard .. ".")).toBeNil()
    expect(Loot.parseLoot(patterns, nil)).toBeNil()
  end)

  it("does nothing when the game gave no roll format", function()
    expect(Loot.parseRoll(Loot.patterns({}), "Brakk rolls 87 (1-100)")).toBeNil()
  end)
end)
