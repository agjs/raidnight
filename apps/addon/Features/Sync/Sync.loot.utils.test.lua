local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Sync/Sync.loot.utils" }))
local Sync, SyncLoot = ns.module("Features.Sync"), ns.module("Features.Sync.Loot")

describe("the lines that tell the raid's addons about the loot", function()
  it("tell what dropped in one line, and read it back", function()
    local lines = Sync.dropLines({ { id = 17064, name = "Shard of the Scale" }, { id = 17001, name = "Plain Blade" } })
    expect(lines).toEqual({ "D~1~1~17064=Shard of the Scale;17001=Plain Blade" })
    expect(Sync.readLootLine(lines[1])).toEqual({
      kind = "drops",
      part = 1,
      parts = 1,
      items = { { id = 17064, name = "Shard of the Scale" }, { id = 17001, name = "Plain Blade" } },
    })
  end)

  it("take as many lines as a long loot needs, none longer than a message holds", function()
    local drops = {}
    for number = 1, 30 do
      drops[number] = { id = 17000 + number, name = "A Rather Long Name Of An Item " .. number }
    end
    local lines = Sync.dropLines(drops)
    expect(#lines > 1).toBe(true)
    local items = {}
    for part, line in ipairs(lines) do
      expect(#line <= SyncLoot.MAX_LINE).toBe(true)
      local news = Sync.readLootLine(line)
      expect(news.part).toBe(part)
      expect(news.parts).toBe(#lines)
      for _, item in ipairs(news.items) do
        items[#items + 1] = item
      end
    end
    expect(#items).toBe(30)
    expect(items[30]).toEqual({ id = 17030, name = "A Rather Long Name Of An Item 30" })
  end)

  it("take the separating characters out of a name", function()
    local line = Sync.dropLines({ { id = 1, name = "Odd~Name;Of=Things" } })[1]
    expect(line).toBe("D~1~1~1=Odd Name Of Things")
  end)

  it("tell of a roll's start: for the reservers or open, and who may roll when the plan does not say", function()
    local reserve = { i = 17064, name = "Shard of the Scale", reserved = true, allowed = { "Quill", "Vexa" } }
    expect(Sync.rollLine(reserve, 20.7, false)).toBe("S~17064~20~r~Shard of the Scale~")
    expect(Sync.rollLine(reserve, 20, true)).toBe("S~17064~20~r~Shard of the Scale~Quill;Vexa")
    expect(Sync.rollLine({ i = 17001, name = "Plain Blade" }, 20, false)).toBe("S~17001~20~o~Plain Blade~")
    expect(Sync.readLootLine("S~17064~20~r~Shard of the Scale~Quill;Vexa")).toEqual({
      kind = "roll",
      item = 17064,
      seconds = 20,
      reserved = true,
      name = "Shard of the Scale",
      allowed = { "Quill", "Vexa" },
    })
    local open = Sync.readLootLine("S~17001~20~o~Plain Blade~")
    expect(open.reserved).toBe(false)
    expect(open.allowed).toBeNil()
  end)

  it("leave the names out of a roll's line when they would not fit", function()
    local many = {}
    for number = 1, 40 do
      many[number] = "Playername" .. number
    end
    local line = Sync.rollLine({ i = 17064, name = "Shard", reserved = true, allowed = many }, 20, true)
    expect(line).toBe("S~17064~20~r~Shard~")
  end)

  it("tell how a roll ended, and that one was called off", function()
    local line = Sync.endLine(17064, { winners = { "Vexa Nightbloom", "Quill" }, high = 71, tier = "off" })
    expect(line).toBe("E~17064~off~71~Vexa Nightbloom;Quill")
    expect(Sync.readLootLine(line)).toEqual({
      kind = "end",
      item = 17064,
      tier = "off",
      high = 71,
      winners = { "Vexa Nightbloom", "Quill" },
    })
    expect(Sync.endLine(17064, { winners = {}, high = 0 })).toBe("E~17064~main~0~")
    expect(Sync.readLootLine("E~17064~main~0~").winners).toEqual({})
    expect(Sync.cancelLine(17064)).toBe("X~17064")
    expect(Sync.readLootLine("X~17064")).toEqual({ kind = "cancel", item = 17064 })
  end)

  it("drop every line that does not fit", function()
    local bad = {
      false,
      42,
      "",
      "Q",
      "Z~1",
      "D~0~1~1=Rag",
      "D~3~2~1=Rag",
      "D~1~99~1=Rag",
      "S~0~20~r~Rag~",
      "S~17064~20~x~Rag~",
      "S~17064~9999~r~Rag~",
      "S~17064~2.5~r~Rag~",
      "E~17064~best~71~Vexa",
      "E~17064~main~101~Vexa",
      "E~x~main~71~Vexa",
      "X~",
      "X~-4",
      string.rep("D", 300),
    }
    for _, line in ipairs(bad) do
      expect(Sync.readLootLine(line)).toBeNil()
    end
  end)

  it("give an item without a name one, so that nothing downstream has none", function()
    expect(Sync.readLootLine("D~1~1~7=").items).toEqual({ { id = 7, name = "Item 7" } })
    expect(Sync.readLootLine("S~7~20~o~~").name).toBe("Item 7")
  end)
end)
