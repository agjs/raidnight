local views = require("views")
local ns = loadAddon(views.FILES)
local Views = ns.module("UI.Views")

---@param overrides table?
---@return table
local function status(overrides)
  local test = {
    sample = true,
    here = 11,
    waiting = 2,
    loot = 0,
    held = { chat = 3, addon = 8, invites = 2, moves = 5, given = 1 },
  }
  for key, value in pairs(overrides or {}) do
    test[key] = value
  end
  return test
end

---@param test table?
---@return table[] blocks
local function testTab(test)
  return Views.test(views.context(ns, { testing = true, test = test or status() }))
end

describe("Views.test", function()
  it("shows where the pretend raid stands and what was kept from the game", function()
    local text = Views.text(testTab())
    expect(text).toContain("The raid  11 here, 2 to join")
    expect(text).toContain("Loot  0 items in the loot window")
    expect(text).toContain("Chat lines  3")
    expect(text).toContain("Addon messages  8")
    expect(text).toContain("Invites  2")
    expect(text).toContain("Group moves  5")
    expect(text).toContain("Handed out  1")
  end)

  it("offers the steps of a night in order, with the reset in the first heading", function()
    local steps = {}
    for _, action in ipairs(views.actions(testTab())) do
      expect(action).toBe("test")
    end
    for _, block in ipairs(testTab()) do
      local button = block.button
      if button then
        steps[#steps + 1] = button.action.step
      end
    end
    expect(steps).toEqual({ "reset", "join", "check", "wipe", "kill", "drop", "rolls", "full", "again" })
  end)

  it("says beside every step's button what the step simulates, in one short sentence", function()
    local options = 0
    for _, block in ipairs(testTab()) do
      if block.kind == "option" then
        options = options + 1
        expect(#block.text > 10 and #block.text <= 52).toBe(true)
        expect(#block.button.text <= 14).toBe(true)
      end
    end
    expect(options).toBe(8)
    expect(Views.text(testTab())).toContain("The missing players join the raid.")
    expect(Views.text(testTab())).toContain("The next hand-over fails, as with full bags.")
  end)

  it("shows nothing outside test mode", function()
    expect(Views.test(views.context(ns))).toEqual({})
  end)
end)
