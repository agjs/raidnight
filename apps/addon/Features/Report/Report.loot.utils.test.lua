local ns = loadAddon(require("toc-files")({
  "Core/Namespace/",
  "Core/Text/",
  "Core/Json/",
  "Core/Codec/",
  "Features/Plan/",
  "Features/Session/",
  "Features/Report/",
}))
local Loot = ns.module("Features.Report.Loot")

describe("Report loot", function()
  it("leaves out an award or a roll from someone who is not among the people", function()
    local session = {
      loot = {
        { i = 1, name = "Shard", t = 5, to = "vexa", how = "roll", rolls = { { "stranger", 3 }, { "vexa", 9 } } },
        { i = 2, name = "Fang", t = 6, to = "stranger", how = "looted" },
      },
    }
    expect(Loot.build(session, { vexa = 1 }, {})).toEqual({
      { i = 1, n = "Shard", t = 5, to = 1, how = "roll", rolls = { { 1, 9 } } },
    })
  end)
end)
