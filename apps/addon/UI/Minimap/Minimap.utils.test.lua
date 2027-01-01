local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "UI/Minimap/Minimap.constants.lua",
  "UI/Minimap/Minimap.utils.lua",
})
local Minimap = ns.module("UI.Minimap")

describe("the minimap button's place and words", function()
  it("sits on a circle around the minimap's middle", function()
    local across, up = Minimap.offset(0, 80)
    expect(across).toBe(80)
    expect(math.abs(up) < 0.001).toBe(true)
    across, up = Minimap.offset(90, 80)
    expect(math.abs(across) < 0.001).toBe(true)
    expect(up).toBe(80)
  end)

  it("says the plan and what a click does", function()
    expect(Minimap.lines("The Barrow Deeps \194\183 Chillhowl")).toEqual({
      "Raid Night",
      "The Barrow Deeps \194\183 Chillhowl",
      "Click: open or close the window",
      "Right-click: go straight to Loot",
      "Drag: move the button",
    })
  end)
end)
