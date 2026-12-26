local ns = loadAddon(require("toc-files")({
  "Core/Namespace/",
  "Core/Text/",
  "Core/Json/",
  "Core/Codec/",
  "Features/Plan/",
  "Features/Session/",
  "Features/Report/",
}))
local Numbers = ns.module("Features.Report.Numbers")

describe("Report numbers", function()
  local numberOf = { brakk = 1, vexa = 2 }

  it("turns keys into numbers, leaving out people it does not have", function()
    expect(Numbers.list({ "vexa", "stranger", "brakk" }, numberOf)).toEqual({ 2, 1 })
  end)

  it("lists amounts by person number", function()
    expect(Numbers.amounts({ vexa = 20, brakk = 10, stranger = 5 }, numberOf)).toEqual({ { 1, 10 }, { 2, 20 } })
  end)
end)
