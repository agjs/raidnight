local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

---@return table Button the module
---@return table Style
---@return table button a new button, not on any window
---@return string[] clicks the actions it was clicked with
local function make()
  local ns = start()
  local Button, clicks = ns.module("UI.Window.Button"), {}
  local button = Button.create(rawget(_G, "UIParent"), function(self)
    clicks[#clicks + 1] = self.action and self.action.type or "none"
  end)
  return Button, ns.module("UI.Window.Style"), button, clicks
end

---@param texture table
---@return number[]
local function color(texture)
  local set = texture._set.SetColorTexture
  return { set[1], set[2], set[3], set[4] }
end

-- A colour of the style with its alpha written out, as a texture is told it.
---@param rgba number[]
---@return number[]
local function full(rgba)
  return { rgba[1], rgba[2], rgba[3], rgba[4] or 1 }
end

describe("Window.button", function()
  it("is as wide as its label, and never narrower than a button may be", function()
    local Button, _, button = make()
    local short = Button.set(button, { text = "", action = { type = "share" } })
    local long = Button.set(button, { text = "Try it with a pretend raid", action = { type = "share" } })
    expect(short).toBe(Button.MIN_WIDTH)
    expect(long).toBe(math.ceil(button.label:GetStringWidth()) + Button.PAD * 2)
    expect(button:GetWidth()).toBe(long)
    expect(long > 120 and long < 260).toBe(true)
    noErrors()
  end)

  it("has one line of metal around its fill, a whole number of pixels thick", function()
    local ns = scenarios.start()
    rawset(_G, "GetPhysicalScreenSize", function()
      return 1920, 1080
    end)
    local button = ns.module("UI.Window.Button").create(CreateFrame("Frame", nil, UIParent), function() end)
    rawset(_G, "GetPhysicalScreenSize", nil)
    local pixel = 768 / 1080
    local rim, edge, fill = { button.rim:GetPoint(1) }, { button.edge:GetPoint(1) }, { button.halves[1]:GetPoint(1) }
    expect({ rim[5] / pixel, edge[5] / pixel, fill[5] / pixel }).toEqual({ 0, -1, -2 })
    noErrors()
  end)

  it("is smaller at the end of a list's line", function()
    local Button, Style, button = make()
    local wide = Button.set(button, { text = "Skip" })
    expect(button:GetHeight()).toBe(Style.BUTTON_HEIGHT)
    local small = Button.set(button, { text = "Skip" }, true)
    expect(button:GetHeight()).toBe(Style.SMALL_BUTTON)
    expect(small < wide).toBe(true)
    noErrors()
  end)

  it("looks different at rest, under the mouse and pressed, and goes back", function()
    local Button, Style, button = make()
    Button.set(button, { text = "Invite", action = { type = "invite" } })
    expect(color(button.shade)[4]).toBe(0)
    button:GetScript("OnEnter")(button)
    expect(color(button.shade)).toEqual(full(Style.COLOR.hover))
    button:GetScript("OnMouseDown")(button)
    expect(color(button.shade)).toEqual(full(Style.COLOR.pressed))
    expect({ button.label:GetPoint() }).toEqual({ "CENTER", button, "CENTER", 0, -1 }) -- the label gives way
    button:GetScript("OnMouseUp")(button)
    expect(color(button.shade)).toEqual(full(Style.COLOR.hover))
    button:GetScript("OnMouseDown")(button)
    button:GetScript("OnLeave")(button) -- the mouse left with the button down
    expect(color(button.shade)[4]).toBe(0)
    expect({ button.label:GetPoint() }).toEqual({ "CENTER", button, "CENTER", 0, 0 })
    noErrors()
  end)

  it("has two looks only: gold for the one thing to press, steel for everything else", function()
    local Button, Style, button = make()
    ---@param style string
    ---@return string
    local function look(style)
      Button.set(button, { text = "Do it", action = { type = "share" }, style = style })
      local top = button.halves[1]._set.SetGradient[3]
      expect(color(button.edge)).toEqual(full(Style.BUTTON[style].edge))
      expect(button.rim:IsShown()).toBe(true)
      return table.concat({ top.r, top.g, top.b }, ",")
    end
    expect(look("primary")).toBe(look("commit"))
    expect(look("quiet")).toBe(look("danger"))
    expect(look("primary") ~= look("quiet")).toBe(true)
    -- no button is ivory or white: the lightest fill is dark gold
    for _, style in ipairs({ "primary", "quiet", "on", "off", "close" }) do
      for _, shade in ipairs(Style.BUTTON[style].fill) do
        expect(shade[1] < 0.7 and shade[2] < 0.5).toBe(true)
      end
    end
    noErrors()
  end)

  it("is words alone as a link of the guide, and lights up under the mouse", function()
    local Button, Style, button = make()
    Button.set(button, { text = "Leave test mode", style = "ghost" })
    expect(button.rim:IsShown()).toBe(false)
    expect(button.halves[1]:IsShown()).toBe(false)
    button:GetScript("OnEnter")(button)
    expect(button.label._set.SetTextColor).toEqual({ n = 3, unpack(Style.COLOR.ivory) })
    button:GetScript("OnLeave")(button)
    expect(button.label._set.SetTextColor).toEqual({ n = 3, unpack(Style.COLOR.muted) })
    noErrors()
  end)

  it("is quiet unless told otherwise, and does what it was set to on a click", function()
    local Button, _, button, clicks = make()
    Button.set(button, { text = "Tell the raid", action = { type = "say", text = "Swap." } })
    expect(button.style).toBe("quiet")
    button:Click()
    Button.set(button, { text = "Done" })
    button:Click()
    expect(clicks).toEqual({ "say", "none" })
    noErrors()
  end)

  it("is faded and takes no click while switched off", function()
    local Button, Style, button, clicks = make()
    Button.set(button, { text = "Start the roll", action = { type = "roll", item = 1 }, disabled = true })
    expect(button:IsEnabled()).toBe(false)
    expect(button._set.SetAlpha[1]).toBe(Style.DISABLED_ALPHA)
    button:Click()
    expect(clicks).toEqual({})
    Button.set(button, { text = "Start the roll", action = { type = "roll", item = 1 } })
    expect(button:IsEnabled()).toBe(true)
    expect(button._set.SetAlpha[1]).toBe(1)
    noErrors()
  end)

  it("gets a bright line around it when the tour asks for it", function()
    local Button, Style, button = make()
    Button.set(button, { text = "Sort the groups", action = { type = "sort", boss = 1 }, marked = true })
    expect(button.marked).toBe(true)
    expect({ button.ring[1]._height, button.ring[3]._width }).toEqual({ 2, 2 })
    expect(color(button.ring[1])).toEqual(full(Style.COLOR.bright))
    Button.set(button, { text = "Sort the groups", action = { type = "sort", boss = 1 } })
    expect(button.marked).toBe(false)
    expect(color(button.ring[1])[4]).toBe(0)
    expect(#mock.marked()).toBe(0)
    noErrors()
  end)
end)
