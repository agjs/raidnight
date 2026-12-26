local ns = loadAddon(require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Session/" }))
local Session = ns.module("Features.Session")

describe("Session ready checks", function()
  it("records who had a flask and food", function()
    local session = Session.new(nil, 1000)
    local check =
      Session.check(session, { { name = "Brakk Stonehollow", class = "WARRIOR", flask = true, food = false } }, 1050)
    expect(check.rows[1][1]).toBe(Session.key("Brakk Stonehollow"))
    expect(check.rows[1].flask).toBe(true)
    expect(check.rows[1].food).toBe(false)
    expect(Session.hasContent(session)).toBe(true)
  end)
end)
