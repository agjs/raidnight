local ns = loadAddon(require("toc-files")({
  "Core/Namespace/",
  "Core/Text/",
  "Core/Json/",
  "Core/Codec/",
  "Features/Plan/",
  "Features/Session/",
  "Features/Report/",
}))
local Checks = ns.module("Features.Report.Checks")

describe("Report checks", function()
  it("writes flask and food as 0 or 1 and leaves out unknown people", function()
    local session = { checks = { { t = 5, rows = { { "vexa", flask = true, food = false }, { "stranger" } } } } }
    expect(Checks.build(session, { vexa = 1 })).toEqual({ { t = 5, rows = { { 1, 1, 0 } } } })
  end)
end)
