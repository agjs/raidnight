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

describe("Views.test", function()
  it("shows where the pretend raid stands and what was kept from the game", function()
    local text = Views.text(Views.test(views.context(ns, { testing = true, test = status() })))
    expect(text).toContain("A pretend raid from the sample plan.")
    expect(text).toContain("Players in the raid  11")
    expect(text).toContain("Players still to join  2")
    expect(text).toContain("Raid chat lines  3")
    expect(text).toContain("Messages to the raid's addons  8")
    expect(text).toContain("Invites  2")
    expect(text).toContain("Group moves  5")
    expect(text).toContain("Items handed out  1")
  end)

  it("offers the steps of a night in order, then reset and leave", function()
    local steps = {}
    for _, row in ipairs(Views.test(views.context(ns, { testing = true, test = status() }))) do
      if row.kind == "action" then
        expect(row.action.type).toBe("test")
        steps[#steps + 1] = row.action.step
      end
    end
    expect(steps).toEqual({ "join", "check", "wipe", "kill", "drop", "rolls", "full", "again", "reset", "leave" })
  end)

  it("says which plan the raid is from, and what the last step did", function()
    local test = status({ sample = false, last = "2 players joined: see the Raid tab." })
    local text = Views.text(Views.test(views.context(ns, { testing = true, test = test })))
    expect(text).toContain("A pretend raid from your loaded plan.")
    expect(text).toContain("2 players joined: see the Raid tab.")
  end)

  it("shows nothing outside test mode", function()
    expect(Views.test(views.context(ns))).toEqual({})
  end)
end)
