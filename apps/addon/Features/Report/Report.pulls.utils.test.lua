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

  it("writes how often each person died, only for a pull that counted deaths", function()
    local session = {
      pulls = {
        { e = 1, name = "Chillhowl", t = 10, d = 5, present = { "vexa", "quill" }, dead = { "vexa", "quill" } },
        {
          e = 1,
          name = "Chillhowl",
          t = 20,
          d = 5,
          present = { "vexa", "quill" },
          dead = {},
          died = { quill = 2, vexa = 1, stranger = 1 },
        },
        { e = 1, name = "Chillhowl", t = 30, d = 5, kill = true, present = { "vexa" }, dead = {}, died = {} },
      },
    }
    local pulls = Pulls.build(session, { vexa = 1, quill = 2 }, nil, nil)
    -- dead at the end of a wipe is not a count of deaths
    expect(pulls[1].died).toBeNil()
    expect(pulls[1].dead).toEqual({ 1, 2 })
    expect(pulls[2].died).toEqual({ { 1, 1 }, { 2, 2 } })
    -- nobody died: an empty list, which is not the same as no list
    expect(pulls[3].died).toEqual({})
  end)
end)
