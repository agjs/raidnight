local fixtures = require("fixtures")
local mock = require("wow-mock")

---@return table ns
local function start()
  mock.install({ members = fixtures.members(), leader = false, name = "Quill Greymantle" })
  return mock.loadToc("", "RaidNight")
end

describe("receiving the plan", function()
  it("asks the group for it", function()
    local Sync = start().module("Features.Sync")
    Sync.ask()
    expect(#mock.registry.sent).toBe(1)
    expect(mock.registry.sent[1].message).toBe("Q")
  end)

  it("takes no piece from someone who may not lead", function()
    local ns = start()
    local Sync = ns.module("Features.Sync")
    Sync.receivePiece("Vexa Nightbloom", "P:a1:2/3:x", mock.now())
    mock.advance(60)
    expect(#mock.registry.sent).toBe(0)
    expect(ns.module("Features.PlanInUse").plan).toBeNil()
  end)
end)
