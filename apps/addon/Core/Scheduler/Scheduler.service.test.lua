local mock = require("wow-mock").install()
local ns = loadAddon({ "Core/Namespace/Namespace.service.lua", "Core/Scheduler/Scheduler.service.lua" })
local Scheduler = ns.module("Core.Scheduler")

describe("Scheduler", function()
  it("runs something once, later", function()
    local runs = 0
    Scheduler.after(2, function()
      runs = runs + 1
    end)
    mock.advance(1)
    expect(runs).toBe(0)
    mock.advance(5)
    expect(runs).toBe(1)
  end)

  it("runs a burst of calls once, after the last one settles", function()
    local ran = {}
    for i = 1, 3 do
      Scheduler.debounce("burst", 1, function()
        ran[#ran + 1] = i
      end)
      mock.advance(0.5)
    end
    mock.advance(1)
    expect(ran).toEqual({ 3 })
  end)

  it("does not run a cancelled call", function()
    local runs = 0
    Scheduler.debounce("cancelled", 1, function()
      runs = runs + 1
    end)
    Scheduler.cancel("cancelled")
    mock.advance(2)
    expect(runs).toBe(0)
  end)
end)
