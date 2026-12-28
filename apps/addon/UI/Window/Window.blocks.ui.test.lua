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
      { kind = "hero", label = "Next boss", text = "Chillhowl", note = "4 of 4 here" },
      { kind = "line", label = "1 missing", parts = { { text = "Vexa Nightbloom", class = "ROGUE" } } },
      { kind = "section", text = "Groups", note = "As planned" },
      { kind = "stats", items = { { label = "Kills", value = "3" } } },
      { kind = "gap" },
      { kind = "action", text = "Paste it on the raid's page.", buttons = { { text = "Copy the report" } } },
      { kind = "option", text = "The raid wipes.", button = { text = "Wipe" } },
      { kind = "nothing-the-window-knows" },
    }, 400)
    for _, text in ipairs({ "Next boss", "Chillhowl", "4 of 4 here", "1 missing", "Vexa Nightbloom", "Groups" }) do
      expect(mock.shows(text)).toBe(true)
    end
    for _, text in ipairs({ "As planned", "Kills", "3", "Paste it on the raid's page.", "The raid wipes." }) do
      expect(mock.shows(text)).toBe(true)
    end
    expect(mock.hasButton("Copy the report")).toBe(true)
    expect(mock.hasButton("Wipe")).toBe(true)
    expect(height).toBe(42 + 22 + 42 + 46 + 10 + 30 + 28)
    expect(mock.squeezedTexts()).toEqual({})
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
    expect(select(4, button:GetPoint())).toBe((488 - button:GetWidth()) / 2)
    noErrors()
  end)
end)
