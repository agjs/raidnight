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
    local short = Button.set(button, { text = "Go", action = { type = "share" } })
    local long = Button.set(button, { text = "Try it with a pretend raid", action = { type = "share" } })
    expect(short).toBe(Button.MIN_WIDTH)
    expect(long).toBe(math.ceil(button.label:GetStringWidth()) + Button.PAD * 2)
    expect(button:GetWidth()).toBe(long)
    expect(long > 120 and long < 260).toBe(true)
    noErrors()
  end)

  it("looks different at rest, under the mouse and pressed, and goes back", function()
    local Button, Style, button = make()
    Button.set(button, { text = "Invite", action = { type = "invite" } })
    local look = Style.BUTTON.quiet
    expect(color(button.fill)).toEqual(full(look.fill))
    button:GetScript("OnEnter")(button)
    expect(color(button.fill)).toEqual(full(look.hover))
    button:GetScript("OnMouseDown")(button)
    expect(color(button.fill)).toEqual(full(look.down))
    expect({ button.label:GetPoint() }).toEqual({ "CENTER", button, "CENTER", 0, -1 }) -- the label gives way
    button:GetScript("OnMouseUp")(button)
    expect(color(button.fill)).toEqual(full(look.hover))
    button:GetScript("OnMouseDown")(button)
    button:GetScript("OnLeave")(button) -- the mouse left with the button down
    expect(color(button.fill)).toEqual(full(look.fill))
    expect({ button.label:GetPoint() }).toEqual({ "CENTER", button, "CENTER", 0, 0 })
    noErrors()
  end)

  it("gives every kind of button its own look", function()
    local Button, Style, button = make()
    local fills = {}
    for _, style in ipairs({ "primary", "quiet", "commit", "danger", "ghost" }) do
      Button.set(button, { text = "Do it", action = { type = "share" }, style = style })
      fills[#fills + 1] = table.concat(color(button.fill), ",")
      expect(color(button.fill)).toEqual(full(Style.BUTTON[style].fill))
    end
    table.sort(fills)
    for index = 2, #fills do
      expect(fills[index] ~= fills[index - 1]).toBe(true)
    end
    -- dark text on a filled button has no shadow; light text keeps the font's own
    Button.set(button, { text = "Do it", style = "primary" })
    expect(button.label._set.SetShadowOffset).toEqual({ n = 2, 0, 0 })
    Button.set(button, { text = "Do it" })
    expect(button.label._set.SetShadowOffset).toEqual({ n = 2, 1, -1 })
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

  it("gets a thick brass line around it when the tour asks for it", function()
    local Button, Style, button = make()
    Button.set(button, { text = "Sort the groups", action = { type = "sort", boss = 1 }, marked = true })
    expect(button.marked).toBe(true)
    expect({ button.edges[1]._height, button.edges[3]._width }).toEqual({ 2, 2 })
    expect(color(button.edges[1])).toEqual({ Style.COLOR.brass[1], Style.COLOR.brass[2], Style.COLOR.brass[3], 1 })
    -- a brass button is marked in ivory: brass on brass would not show
    Button.set(button, { text = "Hand out this loot", action = { type = "handOut" }, style = "commit", marked = true })
    expect(color(button.edges[1])).toEqual({ Style.COLOR.ivory[1], Style.COLOR.ivory[2], Style.COLOR.ivory[3], 1 })
    Button.set(button, { text = "Sort the groups", action = { type = "sort", boss = 1 } })
    expect(button.marked).toBe(false)
    expect({ button.edges[1]._height, button.edges[3]._width }).toEqual({ 1, 1 })
    expect(#mock.marked()).toBe(0)
    noErrors()
  end)
end)
