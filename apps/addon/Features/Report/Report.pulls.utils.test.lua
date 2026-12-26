local ns = loadAddon(require("toc-files")({
  "Core/Namespace/",
  "Core/Text/",
  "Core/Json/",
  "Core/Codec/",
  "Features/Plan/",
  "Features/Session/",
  "Features/Report/",
}))
local Pulls = ns.module("Features.Report.Pulls")

describe("Report pulls", function()
  it("leaves out an open fight and has no boss position without a plan", function()
    local session = {
      pulls = {
        { e = 1, name = "Chillhowl", t = 10, d = 5, present = { "vexa" }, dead = {} },
        { e = 2, name = "Well of Sorrow", t = 20, present = {}, dead = {} },
      },
    }
    local pulls, bossOfEncounter = Pulls.build(session, { vexa = 1 }, nil, nil)
    expect(pulls).toEqual({ { e = 1, n = "Chillhowl", t = 10, d = 5, kill = false, ["in"] = { 1 }, dead = {} } })
    expect(bossOfEncounter).toEqual({})
  end)
end)
