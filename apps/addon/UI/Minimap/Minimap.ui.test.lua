local mock = require("wow-mock")
local scenarios = require("scenarios")

---@param initial table?
---@return table ns
---@return table button
local function start(initial)
  local ns = scenarios.start(initial)
  return ns, assert(rawget(_G, "RaidNightMinimapButton"))
end

describe("the minimap button", function()
  it("sits on the minimap's rim, at the place that was saved", function()
    local _, button = start()
    local point, to, _, across, up = button:GetPoint(1)
    expect(point).toBe("CENTER")
    expect(to).toBe(Minimap)
    expect(math.floor(across + 0.5)).toBe(math.floor(math.cos(math.rad(215)) * 76 + 0.5))
    expect(math.floor(up + 0.5)).toBe(math.floor(math.sin(math.rad(215)) * 76 + 0.5))
    scenarios.noErrors()
  end)

  it("opens and closes the window on a click, and opens the Loot tab on a right-click", function()
    local _, button = start()
    button:Click()
    expect(RaidNightWindow:IsShown()).toBe(true)
    button:Click()
    expect(RaidNightWindow:IsShown()).toBe(false)
    button:GetScript("OnClick")(button, "RightButton")
    expect(RaidNightWindow:IsShown()).toBe(true)
    expect(mock.shows("Nothing has dropped yet")).toBe(true)
    scenarios.noErrors()
  end)

  it("says the plan and what a click does when the mouse is on it", function()
    local ns, button = start({ members = scenarios.group() })
    scenarios.pastePlan(ns)
    button:GetScript("OnEnter")(button)
    expect(rawget(GameTooltip, "_text")).toBe("Raid Night")
    expect(rawget(GameTooltip, "_lines")[1]).toBe("The Barrow Deeps \194\183 Chillhowl")
    expect(rawget(GameTooltip, "_lines")[3]).toBe("Right-click: go straight to Loot")
    button:GetScript("OnLeave")(button)
    scenarios.noErrors()
  end)

  it("moves along the rim to where it is dragged, and stays there", function()
    local ns, button = start()
    mock.state.cursor = { 1275, 778 } -- straight above the minimap's middle
    button:GetScript("OnDragStop")(button)
    local _, _, _, across, up = button:GetPoint(1)
    expect(math.abs(across) < 0.5).toBe(true)
    expect(math.floor(up + 0.5)).toBe(76)
    expect(math.floor(ns.module("Core.Store").setting("minimap") + 0.5)).toBe(90)
    scenarios.noErrors()
  end)

  it("is left out where the client has no minimap", function()
    mock.install()
    Minimap, RaidNightMinimapButton = nil, nil
    mock.loadToc("", "RaidNight")
    expect(rawget(_G, "RaidNightMinimapButton")).toBeNil()
    scenarios.noErrors()
  end)
end)
