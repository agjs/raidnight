local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

describe("Window.guide", function()
  it("is not there outside test mode, and takes no room", function()
    local ns = start({ members = {} })
    SlashCmdList.RAIDNIGHT("")
    expect(mock.shows("Nothing reaches the game.")).toBe(false)
    expect(ns.module("UI.Window.Guide").show(nil)).toBe(0)
    noErrors()
  end)

  it("says on every tab that this is a test, where the tour stands and what to press", function()
    start({ members = {} })
    SlashCmdList.RAIDNIGHT("test")
    for _, tab in ipairs({ "Raid", "Loot", "Report" }) do
      mock.click(tab)
      expect(mock.texts("Test: step")).toEqual({ "Test: step 1 of 10" })
      expect(mock.shows("Nothing reaches the game.")).toBe(true)
      expect(mock.shows("This is your raid, with players still missing.")).toBe(true)
      expect(mock.button("Next: they join").style).toBe("primary")
      expect(mock.button("Explore freely").style).toBe("ghost")
      expect(mock.button("Leave test mode").style).toBe("ghost")
    end
    noErrors()
  end)

  it("plays what the game would do next with its one filled button", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    SlashCmdList.RAIDNIGHT("test")
    expect(ns.module("Features.TestMode").status().waiting).toBe(2)
    mock.click("Next: they join")
    expect(ns.module("Features.TestMode").status().waiting).toBe(0)
    expect(mock.texts("Test: step")).toEqual({ "Test: step 2 of 10" })
    expect(mock.hasButton("Next")).toBe(false) -- this step is the player's: the real button is marked
    expect(mock.marked()[1].label:GetText()).toBe("Sort the groups")
    noErrors()
  end)

  it("keeps its sentence and its note clear of its buttons", function()
    start({ members = {} })
    SlashCmdList.RAIDNIGHT("test")
    local sentence, note
    for _, object in ipairs(mock.registry.frames) do
      local text = object._kind == "FontString" and rawget(object, "_text")
      sentence = sentence or (text and text:find("This is your raid", 1, true) and object)
      note = note or (text == "Nothing reaches the game." and object)
    end
    local next, explore, leave = mock.button("Next:"), mock.button("Explore freely"), mock.button("Leave test mode")
    local width = RaidNightWindow:GetWidth() - 2 -- the strip, inside the window's line
    expect(select(4, sentence:GetPoint(2))).toBe(width - 15 - (next:GetWidth() + 12))
    local links = 8 + leave:GetWidth() + 2 + explore:GetWidth() + 2
    local tag = mock.texts("Test: step 1 of 10")
    expect(#tag).toBe(1)
    expect(note:GetWidth() < width - 15 - links - 8).toBe(true)
    expect(note:GetWidth() > 150).toBe(true) -- and it has the room its words need
    expect(note:GetUnboundedStringWidth() <= note:GetWidth()).toBe(true)
    expect(sentence._set.SetWordWrap).toEqual({ n = 1, false })
    expect(mock.squeezedTexts()).toEqual({})
    noErrors()
  end)

  it("offers the tour again while the player explores, and uses its buttons again", function()
    start({ members = {} })
    SlashCmdList.RAIDNIGHT("test")
    mock.click("Explore freely")
    local made = #mock.registry.frames
    expect(mock.texts("Test mode")).toEqual({ "Test mode" })
    expect(mock.hasButton("Next")).toBe(false)
    expect(mock.hasButton("Explore freely")).toBe(false)
    mock.click("Restart the tour")
    expect(mock.texts("Test: step")).toEqual({ "Test: step 1 of 10" })
    expect(mock.hasButton("Next: they join")).toBe(true)
    expect(#mock.registry.frames).toBe(made)
    noErrors()
  end)
end)
