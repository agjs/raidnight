-- What the preview's states are built from: a fresh game, the sample raid as a real raid, a dead boss, open loot,
-- and the tour of test mode walked to a step. tools/preview/states.lua puts these together.
local mock = require("wow-mock")
local scenarios = require("scenarios")

-- scenarios.lua checks with the test runner's `expect`; here nothing is checked, a state is only looked at
rawset(_G, "expect", function()
  return { toEqual = function() end }
end)

local stage = {}

-- The screen in interface units; states.lua sets it from its arguments.
stage.SCREEN = { 1365, 768 }

---@type table the addon's namespace of the game that is running
local ns

---@param initial table?
function stage.start(initial)
  initial = initial or {}
  initial.screen = stage.SCREEN
  ns = scenarios.start(initial)
end

-- A module of the addon that is running.
---@param name string
---@return any
function stage.module(name)
  return ns.module(name)
end

local window, start = stage.module, stage.start

function stage.link(id, name)
  return "|cffa335ee|Hitem:" .. id .. ":0:0:0:0:0:0:0|h[" .. name .. "]|h|r"
end

-- The sample raid of test mode as a real raid: eight of the first boss's ten players, one who sits this boss out
-- and one the plan does not know, in groups that are not the planned ones.
function stage.raidMembers(leads)
  local sample = window("Features.TestMode").SAMPLE
  local members = {}
  for number = 1, 8 do
    local player = sample.players[number]
    members[#members + 1] = { name = player.n .. " " .. player.s, class = player.c, group = (number % 3) + 1 }
  end
  members[#members + 1] = { name = "Nessa Quillfeather", class = "MAGE", group = 1 }
  members[#members + 1] = { name = "Kaja Wildmane", class = "HUNTER", group = 3 }
  members[1].rank = leads and 2 or 0
  members[2].rank = leads and 0 or 2
  return members
end

function stage.pasteSample()
  local sample = window("Features.TestMode").SAMPLE
  scenarios.pastePlan(ns, window("Core.Codec").pack(sample))
end

---@param setup table?
function stage.leader(setup)
  local initial = { name = "Torvald Ironbrook", masterLooter = true }
  for key, value in pairs(setup or {}) do
    initial[key] = value
  end
  start(initial)
  mock.state.members = stage.raidMembers(true)
  stage.pasteSample()
end

function stage.killFirstBoss()
  mock.fire("ENCOUNTER_START", 501, "Warden of the Stair", 3, 10)
  mock.advance(240)
  mock.fire("ENCOUNTER_END", 501, "Warden of the Stair", 3, 10, 1)
  mock.advance(5)
end

function stage.openLoot()
  mock.state.loot = {
    stage.link(990101, "Warden's Keyring"),
    stage.link(990201, "Ulmoth's Lantern"),
    stage.link(990301, "Vault Pearl"),
    stage.link(990999, "Stairwarden's Greathelm"),
  }
  mock.state.lootSource = "corpse-1"
  mock.fire("LOOT_OPENED", false, false)
  mock.advance(1)
end

function stage.roll(name, value)
  mock.fire("CHAT_MSG_SYSTEM", name .. " rolls " .. value .. " (1-100)")
end

-- Follows the tour until it stands at `step`.
---@param step integer
function stage.tourAt(step)
  start({ members = {}, name = "Agjs Tester" })
  SlashCmdList.RAIDNIGHT("test")
  for _ = 1, 20 do
    local tour = window("Features.TestMode").tour()
    if tour.step >= step then
      break
    end
    scenarios.followTour(ns)
  end
  window("UI.Window").refresh()
end

-- Follows the tour by one step, as a player would.
function stage.followTour()
  return scenarios.followTour(ns)
end

return stage
