local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Core/Text/Text.colors.constants.lua",
  "Core/Text/Text.colors.constants.lua",
  "Core/Text/Text.utils.lua",
  "Core/Text/Text.names.utils.lua",
  "Core/Text/Text.chat.utils.lua",
  "Core/Text/Text.format.utils.lua",
  "Core/Text/Text.service.lua",
  "Core/Text/Text.names.utils.lua",
  "Core/Text/Text.chat.utils.lua",
  "Core/Text/Text.format.utils.lua",
  "Features/Meter/Meter.utils.lua",
})
local Meter = ns.module("Features.Meter")

describe("Meter.pick", function()
  it("takes the fight named after the boss, even with trash on top of it", function()
    local sessions = {
      { id = 1, name = "Chillhowl", seconds = 120 },
      { id = 2, name = "Chillhowl", seconds = 300 },
      { id = 3, name = "Barrow Rat", seconds = 12 },
    }
    expect(Meter.pick(sessions, "Chillhowl", 300)).toBe(2)
  end)

  it("matches a name written differently", function()
    expect(Meter.pick({ { id = 4, name = "kel'thuzad", seconds = 10 } }, "Kel'Thuzad", 400)).toBe(4)
  end)

  it("falls back to the newest fight of the pull's length when names say nothing", function()
    local sessions = { { id = 1, seconds = 60 }, { id = 2, name = "Combat", seconds = 290 }, { id = 3, seconds = 15 } }
    expect(Meter.pick(sessions, "Chillhowl", 300)).toBe(2)
  end)

  it("takes the wipe's own fight, not the kill that came right after it on the same boss", function()
    local sessions = { { id = 1, name = "Chillhowl", seconds = 150 }, { id = 2, name = "Chillhowl", seconds = 300 } }
    expect(Meter.pick(sessions, "Chillhowl", 150)).toBe(1)
    expect(Meter.pick(sessions, "Chillhowl", 300)).toBe(2)
    -- no fight of that length: the newest by name, as before
    expect(Meter.pick(sessions, "Chillhowl", 900)).toBe(2)
  end)

  it("takes nothing rather than the wrong fight", function()
    expect(Meter.pick({ { id = 1, name = "Barrow Rat", seconds = 12 } }, "Chillhowl", 300)).toBeNil()
    expect(Meter.pick({}, "Chillhowl", 300)).toBeNil()
  end)

  it("does not reach back past the newest few fights", function()
    local sessions = { { id = 1, name = "Chillhowl", seconds = 300 } }
    for i = 2, 6 do
      sessions[i] = { id = i, name = "Trash", seconds = 5 }
    end
    expect(Meter.pick(sessions, "Chillhowl", 300)).toBeNil()
  end)
end)
