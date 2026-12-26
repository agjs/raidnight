local fixtures = require("fixtures")
local mock = require("wow-mock")

---@return table ns
local function start()
  mock.install({ members = fixtures.members(), leader = false, name = "Quill Greymantle" })
  return mock.loadToc("", "RaidNight")
end

describe("the game's events of sharing", function()
  it("asks for the plan once after joining a group", function()
    start()
    mock.fire("PLAYER_ENTERING_WORLD", true, false)
    mock.fire("GROUP_ROSTER_UPDATE")
    mock.advance(30)
    expect(#mock.registry.sent).toBe(1)
    expect(mock.registry.sent[1].message).toBe("Q")
    expect(mock.registry.errors).toEqual({})
  end)
end)
