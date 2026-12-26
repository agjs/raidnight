local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

describe("Window.widgets", function()
  it("keeps the mouse wheel inside the ends of what there is to scroll", function()
    local ns = start()
    local scroll = rawget(_G, "CreateFrame")("ScrollFrame")
    ns.module("UI.Window.Widgets").wheelScroll(scroll)
    scroll:SetVerticalScroll(30)
    scroll:GetScript("OnMouseWheel")(scroll, -1)
    expect(scroll:GetVerticalScroll()).toBe(0)
    noErrors()
  end)
end)
