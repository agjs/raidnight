local fixtures = require("fixtures")
local mock = require("wow-mock")

---@param leader boolean
---@return table ns
local function start(leader)
  local members = fixtures.members()
  members[1].rank = 2
  mock.install({ members = members, leader = leader })
  return mock.loadToc("", "RaidNight")
end

describe("sending the plan", function()
  it("says why there is nothing to share", function()
    local Sync = start(true).module("Features.Sync")
    local ok, problem = Sync.share()
    expect(ok).toBe(false)
    expect(problem).toBe("There is no plan from the site to share. Paste one first.")
    expect(Sync.isSharing()).toBe(false)
  end)

  it("is for the leader or an assistant", function()
    local ns = start(false)
    ns.module("Features.PlanInUse").importText(ns.module("Core.Codec").pack(fixtures.rawPlan()))
    local ok, problem = ns.module("Features.Sync").share()
    expect(ok).toBe(false)
    expect(problem).toBe("Only the raid leader or an assistant shares the plan.")
  end)
end)
