local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Plan/" }))
local Players = ns.module("Features.Plan.Players")

describe("Plan players", function()
  it("drops a role it does not know", function()
    local players = Players.read({ { n = "Brakk", r = "bard", b = false } })
    expect(players[1]).toEqual({ n = "Brakk" })
  end)

  it("names the player that has no name", function()
    expect(select(2, Players.read({ { n = "Brakk" }, {} }))).toContain("Player 2")
    expect(select(2, Players.read(nil))).toContain("no players")
  end)
end)
