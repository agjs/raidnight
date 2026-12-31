local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

---@return table Blocks
local function open()
  local ns = start()
  SlashCmdList.RAIDNIGHT("")
  return ns.module("UI.Window.Blocks")
end

describe("Window.blocks", function()
  it("reuses its frames when it draws again", function()
    local ns = start()
    SlashCmdList.RAIDNIGHT("")
    local before = #mock.registry.frames
    ns.module("UI.Window").refresh()
    expect(#mock.registry.frames).toBe(before)
    noErrors()
  end)

  it("hides what a shorter view no longer needs", function()
    local Blocks = open()
    Blocks.draw({}, 400)
    expect(mock.hasButton("Paste the raid plan")).toBe(false)
    expect(mock.shows("No raid plan yet")).toBe(false)
    noErrors()
  end)

  it("draws every kind of block, one under the other, and says how high they are together", function()
    local Blocks = open()
    local height = Blocks.draw({
      { kind = "caption", text = "Groups", bar = { here = 3, of = 4 } },
      { kind = "line", label = "Your reserves", parts = { { text = "Vexa Nightbloom", class = "ROGUE" } } },
      { kind = "section", text = "Groups", note = "As planned" },
      { kind = "stats", items = { { label = "Kills", value = "3" } } },
      { kind = "gap" },
      { kind = "action", text = "Paste it on the raid's page.", buttons = { { text = "Copy the report" } } },
      { kind = "option", text = "The raid wipes.", button = { text = "Wipe" } },
      { kind = "nothing-the-window-knows" },
    }, 400)
    for _, text in ipairs({ "GROUPS", "3 of 4 here", "1 missing", "Your reserves", "Vexa Nightbloom", "Groups" }) do
      expect(mock.shows(text)).toBe(true)
    end
    for _, text in ipairs({ "As planned", "Kills", "3", "Paste it on the raid's page.", "The raid wipes." }) do
      expect(mock.shows(text)).toBe(true)
    end
    expect(mock.hasButton("Copy the report")).toBe(true)
    expect(mock.hasButton("Wipe")).toBe(true)
    expect(height).toBe(44 + 24 + 44 + 46 + 10 + 36 + 32)
    expect(mock.squeezedTexts()).toEqual({})
    noErrors()
  end)

  it("fills the bar of a tab's first line by how many are here, and lights a status", function()
    local Blocks = open()
    Blocks.draw({ { kind = "caption", text = "Groups", bar = { here = 1, of = 4 } } }, 400)
    local fill
    for _, object in ipairs(mock.registry.frames) do
      local bar = object._kind == "Frame" and object._shown and rawget(object, "fill")
      fill = fill or (bar and object._width == 168 and bar)
    end
    expect(fill._width).toBe((168 - 2) / 4)
    Blocks.draw({ { kind = "caption", text = "Tonight", status = { text = "Recording", tone = "green" } } }, 400)
    expect(mock.shows("Recording")).toBe(true)
    expect(mock.shows("of 4 here")).toBe(false)
    noErrors()
  end)

  it("draws a panel around its rows: a heading with a note and a button, lines, settings and a last line", function()
    local Blocks = open()
    local skip = { text = "Skip", action = { type = "skip", name = "Vexa Nightbloom" } }
    local height = Blocks.draw({
      {
        kind = "panel",
        text = "Not here yet \194\183 1",
        note = "Tonight",
        button = { text = "Invite all 1", style = "primary" },
        rows = {
          {
            kind = "line",
            tile = "ROGUE",
            parts = { { text = "Vexa Nightbloom" } },
            role = "damage",
            buttons = { skip },
          },
          { kind = "setting", text = "Hand out by itself", note = "Off", buttons = { { text = "On", style = "off" } } },
        },
        more = "3 more below",
      },
    }, 400)
    expect(mock.texts("Not here yet")).toEqual({ "NOT HERE YET \194\183 1" })
    for _, text in ipairs({ "Tonight", "Vexa Nightbloom", "Hand out by itself", "Off", "3 more below" }) do
      expect(mock.shows(text)).toBe(true)
    end
    expect(mock.button("Invite all 1").style).toBe("primary")
    expect(mock.button("Skip"):GetHeight()).toBe(23) -- a button of a line is the small one
    expect(mock.button("On"):GetHeight()).toBe(27)
    expect(height).toBe(38 + 32 + 52 + 28 + 1 + 14)
    expect(mock.squeezedTexts()).toEqual({})
    noErrors()
  end)

  it("pages a panel's long list with the mouse wheel, and leaves the wheel to the window otherwise", function()
    local ns = scenarios.start()
    SlashCmdList.RAIDNIGHT("")
    local Blocks, Context = ns.module("UI.Window.Blocks"), ns.module("UI.Window.Context")
    Blocks.draw({ { kind = "panel", text = "Not here yet", rows = {}, wheel = "invites" } }, 400)
    ---@type any
    local panel
    for _, object in ipairs(mock.registry.frames) do
      panel = panel or (object._kind == "Frame" and rawget(object, "list") == "invites" and object)
    end
    expect(panel._set.EnableMouseWheel).toEqual({ n = 1, true })
    panel:GetScript("OnMouseWheel")(panel, -1)
    expect(Context.read().paged.invites).toBe(0) -- nothing to page: no plan
    Blocks.draw({ { kind = "panel", text = "Skipped", rows = {} } }, 400)
    expect(panel._set.EnableMouseWheel).toEqual({ n = 1, false })
    noErrors()
  end)

  it("colours a name by its class and quiet words by their tone", function()
    local Blocks = open()
    Blocks.draw({
      {
        kind = "line",
        parts = { { text = "Vexa", class = "ROGUE" }, { text = " and ", tone = "muted" }, { text = "Kaja" } },
      },
    }, 400)
    local found
    for _, object in ipairs(mock.registry.frames) do
      local text = object._kind == "FontString" and rawget(object, "_text")
      found = found or (text and text:find("Vexa", 1, true) and text)
    end
    expect(found).toBe("|cfffff569Vexa|r|cffa39d90 and |rKaja")
    noErrors()
  end)

  it("cuts a text short instead of letting it wrap or run under its button", function()
    local Blocks = open()
    Blocks.draw({
      { kind = "action", text = string.rep("A long sentence. ", 12), buttons = { { text = "Copy the report" } } },
    }, 400)
    local button = mock.button("Copy the report")
    expect(#mock.texts("A long sentence")).toBe(1)
    for _, object in ipairs(mock.registry.frames) do
      local text = object._kind == "FontString" and rawget(object, "_text")
      if text and text:find("A long sentence", 1, true) then
        expect(object._set.SetWordWrap).toEqual({ n = 1, false })
        local point, _, toPoint, right = object:GetPoint(2)
        expect({ point, toPoint }).toEqual({ "TOPRIGHT", "TOPLEFT" })
        expect(right).toBe(select(4, button:GetPoint()) - 10) -- it ends before the button starts
      end
    end
    noErrors()
  end)

  it("centres an empty tab's one sentence and its buttons", function()
    local Blocks = open()
    local alone = Blocks.draw({ { kind = "empty", text = "Nothing has dropped yet.", buttons = {} } }, 400)
    local withButtons = Blocks.draw({
      { kind = "empty", text = "No raid plan yet.", buttons = { { text = "Paste the raid plan" } } },
    }, 400)
    expect(alone < withButtons).toBe(true)
    local button = mock.button("Paste the raid plan")
    expect(select(4, button:GetPoint())).toBe((520 - button:GetWidth()) / 2)
    noErrors()
  end)
end)
