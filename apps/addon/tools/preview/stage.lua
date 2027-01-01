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

-- The loot of the first boss in the open loot window. `withLesser` adds a rare and two uncommon items that the
-- plan says nothing about.
---@param withLesser boolean?
function stage.openLoot(withLesser)
  mock.state.loot = {
    stage.link(990101, "Warden's Keyring"),
    stage.link(990201, "Ulmoth's Lantern"),
    stage.link(990301, "Vault Pearl"),
    stage.link(990999, "Stairwarden's Greathelm"),
  }
  if withLesser then
    mock.state.quality = { [880001] = 3, [880002] = 2, [880003] = 2 }
    mock.state.loot[5] = "|cff0070dd|Hitem:880001:0:0:0:0:0:0:0|h[Band of the Lower Stair]|h|r"
    mock.state.loot[6] = "|cff1eff00|Hitem:880002:0:0:0:0:0:0:0|h[Mossgrown Cloak]|h|r"
    mock.state.loot[7] = "|cff1eff00|Hitem:880003:0:0:0:0:0:0:0|h[Stairkeeper's Gloves]|h|r"
  end
  mock.state.lootSource = "corpse-1"
  mock.fire("LOOT_OPENED", false, false)
  mock.advance(1)
end

-- A player rolls: /roll, or with `high` 99 the roll for off spec.
---@param name string
---@param value integer
---@param high integer?
function stage.roll(name, value, high)
  mock.fire("CHAT_MSG_SYSTEM", name .. " rolls " .. value .. " (1-" .. (high or 100) .. ")")
end

-- A raid member without lead whose leader's addon sent the sample plan. `change` changes the plan first.
---@param change fun(raw: table)?
---@return string leader the name of the one who leads
function stage.member(change)
  start({ name = "Corvin Ashgrove", leader = false })
  mock.state.members = stage.raidMembers(false)
  local raw = window("Core.Json").decode(window("Core.Json").encode(window("Features.TestMode").SAMPLE))
  if change then
    change(raw)
  end
  local leads = mock.state.members[2].name
  window("Core.Store").savePlan(assert(window("Features.Plan").read(raw)), leads, mock.now())
  window("Features.PlanInUse").restore()
  return leads
end

-- The leader's addon tells this player's addon something about the loot.
---@param leads string
---@param line string
function stage.hear(leads, line)
  mock.fire("CHAT_MSG_ADDON", "RaidNightLoot", line, "RAID", leads)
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
