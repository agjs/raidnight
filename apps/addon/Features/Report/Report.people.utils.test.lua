local ns = loadAddon(require("toc-files")({
  "Core/Namespace/",
  "Core/Text/",
  "Core/Json/",
  "Core/Codec/",
  "Features/Plan/",
  "Features/Session/",
  "Features/Report/",
}))
local People = ns.module("Features.Report.People")

describe("Report people", function()
  it("lists people in the order they were seen, and numbers them", function()
    local session = {
      order = { "vexa", "brakk" },
      people = { brakk = { name = "Brakk", first = 1, last = 2 }, vexa = { name = "Vexa", first = 3, last = 4 } },
    }
    local people, numberOf = People.build(session, nil, nil)
    expect(people[1]).toEqual({ n = "Vexa", first = 3, last = 4 })
    expect(numberOf).toEqual({ vexa = 1, brakk = 2 })
  end)
end)
