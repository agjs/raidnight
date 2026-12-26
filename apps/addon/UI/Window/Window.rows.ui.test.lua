local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

describe("Window.rows", function()
  it("reuses its row frames when it draws again", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("")
    local before = #mock.registry.frames
    ns.module("UI.Window").refresh()
    expect(#mock.registry.frames).toBe(before)
    noErrors()
  end)

  it("hides the rows a shorter view no longer needs", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("")
    ns.module("UI.Window.Rows").draw({})
    expect(mock.hasButton("Paste the raid plan")).toBe(false)
    noErrors()
  end)
end)
