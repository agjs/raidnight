local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors
local night = scenarios.night
local shard = scenarios.shard

describe("Window", function()
  it("opens on the tab it is asked for, and stays on it for a name it does not know", function()
    local ns = start()
    local Window = ns.module("UI.Window")
    Window.show("report")
    Window.show("nowhere")
    expect(mock.hasButton("Paste the raid plan")).toBe(false)
    noErrors()
  end)

  it("brings a leader to the drops when they arrive", function()
    local ns = night()
    ns.module("UI.Window").show("raid")
    mock.state.loot = { shard }
    mock.fire("LOOT_OPENED", false, false)
    mock.advance(1)
    expect(mock.hasButton("Start the roll")).toBe(true)
    noErrors()
  end)
end)
