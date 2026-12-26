local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Plan/" }))
local Bosses = ns.module("Features.Plan.Bosses")

describe("Plan bosses", function()
  it("numbers a boss by its place when it has no position, and skips other names that do not read", function()
    local bosses = Bosses.read({ { n = "Chillhowl", a = { 7, "Matriarch" }, ["in"] = { 1 } } }, 1)
    expect(bosses[1]).toEqual({ p = 1, n = "Chillhowl", a = { "Matriarch" }, ["in"] = { 1 } })
  end)

  it("refuses too many bosses", function()
    local raw = {}
    for i = 1, 41 do
      raw[i] = { n = "Boss" .. i, ["in"] = {} }
    end
    expect(select(2, Bosses.read(raw, 0))).toContain("too many bosses")
  end)
end)
