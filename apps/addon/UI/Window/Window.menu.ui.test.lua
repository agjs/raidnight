local mock = require("wow-mock")
local scenarios = require("scenarios")
local noErrors = scenarios.noErrors

-- The window on the Boss Guides page, at the plan's next boss.
---@return table ns
local function open()
  local ns = scenarios.night()
  ns.module("UI.Window").show("raid")
  mock.click("Boss Guides")
  return ns
end

describe("Window.menu", function()
  it("opens the list under its box, and a pick shows that boss and closes it", function()
    open()
    expect(mock.hasButton("The Wild King")).toBe(false)
    mock.click("Chillhowl")
    expect(mock.shows("Hyjal Summit")).toBe(true)
    expect(mock.button("Hyjal Summit"):IsEnabled()).toBe(false) -- a heading
    mock.click("The Wild King")
    expect(mock.hasButton("Umbrinoth")).toBe(false)
    expect(mock.hasButton("The Wild King")).toBe(true) -- what the box says now
    expect(mock.shows("Hyjal Summit \194\183 boss 13 of 13")).toBe(true)
    noErrors()
  end)

  it("closes without a pick on a click anywhere else", function()
    open()
    mock.click("Chillhowl")
    for _, frame in ipairs(mock.registry.frames) do
      local strata = frame._set.SetFrameStrata
      if strata and strata[1] == "DIALOG" and frame._scripts.OnMouseDown then
        frame:GetScript("OnMouseDown")(frame)
      end
    end
    expect(mock.hasButton("Umbrinoth")).toBe(false)
    expect(mock.hasButton("Chillhowl")).toBe(true)
    noErrors()
  end)

  it("goes away with the page it is on", function()
    local ns = open()
    mock.click("Chillhowl")
    ns.module("UI.Window").show("report")
    expect(mock.hasButton("Chillhowl")).toBe(false)
    expect(mock.hasButton("Umbrinoth")).toBe(false)
    noErrors()
  end)

  it("marks the boss that is open, and lights the line under the mouse", function()
    open()
    mock.click("Chillhowl")
    local row = mock.button("Umbrinoth")
    row:GetScript("OnEnter")(row)
    local lit = row.shade._set.SetColorTexture[4]
    row:GetScript("OnLeave")(row)
    expect(lit > row.shade._set.SetColorTexture[4]).toBe(true)
    noErrors()
  end)

  it("makes its lines once and uses them again", function()
    open()
    mock.click("Chillhowl")
    mock.click("Umbrinoth")
    local made = #mock.registry.frames
    mock.click("Umbrinoth")
    mock.click("Amethrax")
    expect(#mock.registry.frames).toBe(made)
    noErrors()
  end)
end)
