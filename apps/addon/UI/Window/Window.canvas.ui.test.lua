local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

---@return table ns
---@return table Canvas
local function open()
  local ns = start()
  SlashCmdList.RAIDNIGHT("")
  ns.module("UI.Window.Blocks").draw({}, 400) -- no button of a view is left on screen
  return ns, ns.module("UI.Window.Canvas")
end

---@param text string
---@return number left where the button starts, from the canvas's left edge
local function leftOf(text)
  local _, _, _, left = mock.button(text):GetPoint()
  return left
end

describe("Window.canvas", function()
  it("puts buttons side by side, the last one ending at the right edge", function()
    local ns, Canvas = open()
    local Style = ns.module("UI.Window.Style")
    local specs = { { text = "Send to the raid" }, { text = "Paste a newer plan" } }
    local left = Canvas.buttons(specs, Style.INNER, 0, 30)
    local first, second = mock.button("Send to the raid"), mock.button("Paste a newer")
    expect(leftOf("Send to the raid")).toBe(left)
    expect(leftOf("Paste a newer")).toBe(left + first:GetWidth() + Canvas.GAP)
    expect(leftOf("Paste a newer") + second:GetWidth()).toBe(Style.INNER)
    local _, _, _, _, top = first:GetPoint()
    expect(top).toBe(-(30 - Style.BUTTON_HEIGHT) / 2) -- in the middle of its row
    noErrors()
  end)

  it("centres a row of buttons, or starts it at the left, when asked to", function()
    local ns, Canvas = open()
    local Style = ns.module("UI.Window.Style")
    Canvas.buttons({ { text = "Paste the raid plan" } }, 0, 0, 22, { centred = true })
    local width = mock.button("Paste the raid plan"):GetWidth()
    expect(leftOf("Paste the raid plan")).toBe((Style.INNER - width) / 2)
    Canvas.buttons({ { text = "Players join" } }, 0, 40, 28, { fromLeft = true })
    expect(leftOf("Players join")).toBe(0)
    noErrors()
  end)

  it("makes the buttons of a list's line small, and joins the halves of a switch", function()
    local ns, Canvas = open()
    local Style = ns.module("UI.Window.Style")
    Canvas.buttons({ { text = "Skip" } }, Style.INNER, 0, 32, { small = true })
    expect(mock.button("Skip"):GetHeight()).toBe(Style.SMALL_BUTTON)
    Canvas.buttons({ { text = "On", style = "on" }, { text = "Off", style = "off" } }, 200, 0, 52, { joined = true })
    local on = mock.button("On")
    expect(leftOf("Off")).toBe(leftOf("On") + on:GetWidth())
    expect(on.rim:IsShown()).toBe(false) -- the line around a switch is its tray's
    expect(mock.button("Off").edge:IsShown()).toBe(false)
    noErrors()
  end)

  it("uses its buttons again on the next view, and hides the ones that view does not need", function()
    local ns, Canvas = open()
    local Style = ns.module("UI.Window.Style")
    Canvas.finish(10, 100)
    Canvas.buttons({ { text = "One" }, { text = "Two" }, { text = "Three" } }, Style.INNER, 0, 22)
    Canvas.finish(22, 100)
    local made = #mock.registry.frames
    Canvas.buttons({ { text = "Four" } }, Style.INNER, 0, 22)
    Canvas.finish(22, 100)
    expect(#mock.registry.frames).toBe(made)
    expect(mock.hasButton("Four")).toBe(true)
    expect(mock.hasButton("Two")).toBe(false)
    expect(mock.hasButton("Three")).toBe(false)
    noErrors()
  end)

  it("shows a thumb only for a view that is taller than the window may be, and moves it with the view", function()
    local _, Canvas = open()
    local scroll = assert(mock.first("ScrollFrame"))
    local thumb
    for _, object in ipairs(mock.registry.frames) do
      thumb = thumb
        or (object._kind == "Texture" and object._width == 3 and object._parent == RaidNightWindow and object)
    end
    Canvas.finish(300, 400)
    expect(thumb:IsShown()).toBe(false)
    Canvas.finish(800, 400)
    expect(thumb:IsShown()).toBe(true)
    expect(thumb:GetHeight()).toBe(200) -- half of the view is in sight
    expect(select(5, thumb:GetPoint())).toBe(0)
    scroll:SetVerticalScroll(400)
    expect(select(5, thumb:GetPoint())).toBe(-200)
    Canvas.finish(500, 400) -- a shorter view: the scroll comes back to where there is something to see
    expect(scroll:GetVerticalScroll()).toBe(100)
    Canvas.scrollToTop()
    expect(scroll:GetVerticalScroll()).toBe(0)
    noErrors()
  end)

  it("does not scroll to show nothing but the empty end of a view", function()
    local _, Canvas = open()
    local scroll = assert(mock.first("ScrollFrame"))
    local wheel = scroll:GetScript("OnMouseWheel")
    Canvas.finish(401, 400, 14)
    wheel(scroll, -1)
    expect(scroll:GetVerticalScroll()).toBe(0)
    Canvas.finish(434, 400, 14)
    wheel(scroll, -1)
    expect(scroll:GetVerticalScroll()).toBe(20)
    noErrors()
  end)

  it("starts lower while the guide of test mode is shown, and hides for the text box", function()
    local ns = start({ members = {} })
    SlashCmdList.RAIDNIGHT("")
    local Style, Guide = ns.module("UI.Window.Style"), ns.module("UI.Window.Guide")
    local scroll = assert(mock.first("ScrollFrame"))
    expect(select(5, scroll:GetPoint())).toBe(-Style.HEADER)
    SlashCmdList.RAIDNIGHT("test")
    expect(select(5, scroll:GetPoint())).toBe(-(Style.HEADER + Guide.HEIGHT))
    ns.module("UI.Window").showImport()
    expect(scroll:IsShown()).toBe(false)
    mock.click("Cancel")
    expect(scroll:IsShown()).toBe(true)
    noErrors()
  end)
end)
