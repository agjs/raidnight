local mock = require("wow-mock")
local scenarios = require("scenarios")
local noErrors = scenarios.noErrors

---@return table Blocks
local function open()
  local ns = scenarios.start()
  SlashCmdList.RAIDNIGHT("")
  return ns.module("UI.Window.Blocks")
end

describe("Window.caption", function()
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

  it("writes its heading in capitals, and is higher with a bar than without", function()
    local Blocks = open()
    local plain = Blocks.draw({ { kind = "caption", text = "4 to hand out" } }, 400)
    expect(mock.texts("4 TO HAND OUT")).toEqual({ "4 TO HAND OUT" })
    local barred = Blocks.draw({ { kind = "caption", text = "Groups", bar = { here = 0, of = 0 } } }, 400)
    expect(barred - plain).toBe(10)
    expect(mock.shows("0 of 0 here")).toBe(true)
    noErrors()
  end)

  it("shows a status without a light when it has no tone, and hides what a later view does not need", function()
    local Blocks = open()
    Blocks.draw({ { kind = "caption", text = "Loot", status = { text = "Loot is closed" } } }, 400)
    expect(mock.shows("Loot is closed")).toBe(true)
    Blocks.draw({}, 400)
    expect(mock.shows("Loot is closed")).toBe(false)
    noErrors()
  end)
end)
