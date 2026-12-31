-- Plays the addon into each state worth looking at and writes a dump of the window for every one of them.
-- From apps/addon/:
--   luajit tools/preview/states.lua <folder for the dumps> [screen width] [screen height] [glyph scale]
-- tools/preview/shoot.js turns the dumps into pictures.
package.path = "tools/?.lua;tools/preview/?.lua;" .. package.path
local mock = require("wow-mock")
local dump = require("mock.dump")
local metrics = require("mock.metrics")
local stage = require("stage")

local OUT = assert(arg[1], "usage: luajit tools/preview/states.lua <folder> [width] [height] [glyph scale] [name]")
stage.SCREEN = { tonumber(arg[2]) or 1365, tonumber(arg[3]) or 768 }
metrics.scale = tonumber(arg[4]) or 1

local start, window, leader, pasteSample = stage.start, stage.module, stage.leader, stage.pasteSample
local killFirstBoss, openLoot, roll, tourAt = stage.killFirstBoss, stage.openLoot, stage.roll, stage.tourAt
local link, raidMembers = stage.link, stage.raidMembers

---@type { [1]: string, [2]: fun() }[]
local STATES = {}

---@param name string
---@param play fun()
local function state(name, play)
  STATES[#STATES + 1] = { name, play }
end

state("no-plan", function()
  start({ members = {} })
  SlashCmdList.RAIDNIGHT("")
end)

state("paste-box", function()
  start({ members = {} })
  window("UI.Window").showImport()
end)

state("paste-box-wrong-text", function()
  start({ members = {} })
  window("UI.Window").showImport()
  mock.first("EditBox"):SetText("RN1:this is not a plan")
  mock.click("Read the plan")
end)

state("raid-plan-alone", function()
  start({ members = {}, name = "Torvald Ironbrook" })
  pasteSample()
  window("UI.Window").show("raid")
end)

state("raid-leader", function()
  leader()
  window("UI.Window").show("raid")
end)

state("raid-sorting", function()
  leader({ deafGroups = true })
  window("UI.Window").show("raid")
  mock.click("Sort the groups")
end)

state("raid-sorted-second-boss", function()
  leader()
  window("UI.Window").show("raid")
  mock.click("Sort the groups")
  mock.advance(30)
  killFirstBoss()
  window("UI.Window").show("raid")
end)

state("raid-member", function()
  start({ name = "Corvin Ashgrove", leader = false })
  mock.state.members = raidMembers(false)
  local Current = window("Features.PlanInUse")
  local plan = window("Features.Plan").read(window("Features.TestMode").SAMPLE)
  window("Core.Store").savePlan(plan, "Sella Brightwater")
  Current.restore()
  window("UI.Window").show("raid")
end)

state("raid-member-double-reserve", function()
  start({ name = "Corvin Ashgrove", leader = false })
  mock.state.members = raidMembers(false)
  local raw = window("Features.TestMode").SAMPLE
  local copy = window("Core.Json").decode(window("Core.Json").encode(raw))
  copy.reserves[1].x = { copy.reserves[1].p[1] }
  copy.reserves[1].b, copy.holds[1].b = 1, 2
  window("Core.Store").savePlan(assert(window("Features.Plan").read(copy)), "Sella Brightwater", mock.now())
  window("Features.PlanInUse").restore()
  window("UI.Window").show("raid")
end)

state("invites", function()
  leader()
  window("UI.Window").show("invites")
end)

-- most of the raid is still missing: the list pages, and two players were skipped
state("invites-many", function()
  leader()
  mock.state.members = { mock.state.members[1] }
  mock.fire("GROUP_ROSTER_UPDATE")
  window("UI.Window").show("invites")
  mock.click("Skip", 2)
  mock.click("Skip", 4)
end)

state("leader", function()
  leader()
  window("UI.Window").show("leader")
end)

state("leader-no-plan", function()
  start({ members = {}, name = "Torvald Ironbrook" })
  window("UI.Window").show("leader")
end)

state("loot-empty", function()
  leader()
  window("UI.Window").show("loot")
end)

state("loot-dropped", function()
  leader()
  killFirstBoss()
  openLoot()
  window("UI.Window").show("loot")
end)

state("loot-rolling", function()
  leader()
  killFirstBoss()
  openLoot()
  window("UI.Window").show("loot")
  mock.click("Start the roll", 1)
  roll("Corvin Ashgrove", 71)
  roll("Odo Fennick", 40)
  window("UI.Window").refresh()
end)

state("loot-won", function()
  leader()
  killFirstBoss()
  openLoot()
  window("UI.Window").show("loot")
  mock.click("Start the roll", 1)
  roll("Corvin Ashgrove", 71)
  roll("Odo Fennick", 40)
  roll("Hilde Stormrest", 12)
  window("UI.Window").refresh()
end)

state("loot-handing-out", function()
  leader()
  killFirstBoss()
  openLoot()
  window("UI.Window").show("loot")
  mock.click("Hand out this loot")
  mock.advance(3)
  roll("Corvin Ashgrove", 71)
  window("UI.Window").refresh()
end)

state("loot-handed-out", function()
  leader()
  killFirstBoss()
  openLoot()
  window("UI.Window").show("loot")
  mock.click("Start the roll", 1)
  roll("Corvin Ashgrove", 71)
  roll("Odo Fennick", 40)
  roll("Hilde Stormrest", 12)
  window("UI.Window").refresh()
  mock.click("Give to Corvin")
  mock.state.loot[1] = false
  mock.fire("LOOT_SLOT_CLEARED", 1)
  mock.fire("CHAT_MSG_LOOT", "Corvin Ashgrove receives loot: " .. link(990101, "Warden's Keyring") .. ".")
  mock.advance(1)
  window("UI.Window").refresh()
end)

state("loot-member", function()
  start({ name = "Corvin Ashgrove", leader = false })
  mock.state.members = raidMembers(false)
  local plan = window("Features.Plan").read(window("Features.TestMode").SAMPLE)
  window("Core.Store").savePlan(plan, "Sella Brightwater")
  window("Features.PlanInUse").restore()
  openLoot()
  window("UI.Window").show("loot")
end)

state("report-empty", function()
  start({ members = {} })
  window("UI.Window").show("report")
end)

state("report", function()
  leader()
  killFirstBoss()
  window("UI.Window").show("report")
end)

state("report-copy-box", function()
  leader()
  killFirstBoss()
  window("UI.Window").showExport()
end)

for step = 1, 10 do
  state(string.format("tour-%02d", step), function()
    tourAt(step)
  end)
end

-- Step 6 only waits, so following the tour never stops at it: play up to the click that starts it.
state("tour-06", function()
  tourAt(5)
  mock.marked()[1]:Click()
  mock.advance(2.5)
  window("UI.Window").refresh()
end)

state("tour-06-tie", function()
  tourAt(5)
  mock.marked()[1]:Click()
  mock.advance(4.5)
  window("UI.Window").refresh()
end)

state("test-explore", function()
  start({ members = {}, name = "Agjs Tester" })
  SlashCmdList.RAIDNIGHT("test")
  mock.click("Explore freely")
  mock.click("Players join")
end)

state("buttons-hover-pressed", function()
  leader()
  window("UI.Window").show("raid")
  for _, object in ipairs(mock.registry.frames) do
    local label = object._kind == "Button" and rawget(object, "label")
    local text = label and rawget(label, "_text")
    if text == "Sort the groups" then
      object:GetScript("OnEnter")(object)
    elseif text == "Leader" then
      object:GetScript("OnEnter")(object)
    elseif text == "Loot" then
      object:GetScript("OnEnter")(object)
    end
  end
end)

local only = arg[5]
for _, entry in ipairs(STATES) do
  if not only or entry[1]:find(only, 1, true) then
    entry[2]()
    dump.write(OUT .. "/" .. entry[1] .. ".json")
  end
end
