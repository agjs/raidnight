-- Test mode: the buttons that play the night forward. Each one tells the features what the game would have
-- told them (a roster update, a boss fight, an open loot window, the raid's rolls), and nothing else.
---@alias RaidNightTestStep "join"|"check"|"wipe"|"kill"|"drop"|"again"|"full"|"rolls"|"reset"|"leave"

local _, ns = ...
---@class FeaturesTestMode
local TestMode = ns.module("Features.TestMode")
---@type FeaturesTestModeState
local State = ns.module("Features.TestMode.State")
---@type FeaturesTestModeWorld
local World = ns.module("Features.TestMode.World")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")
---@type FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")

local note = Text.sayAsTest

-- The number of the first boss of the plan that the night's record has not seen die, as the Raid tab counts it.
---@param plan RaidNightPlan
---@return integer?
local function nextBoss(plan)
  local session = Store.lastSession()
  local dead = {}
  for _, pull in ipairs(session and session.pulls or {}) do
    local number = pull.kill and Plan.bossNumber(Current.index --[[@as RaidNightPlanIndex]], pull.name)
    if number then
      dead[number] = true
    end
  end
  for number = 1, #plan.bosses do
    if not dead[number] then
      return number
    end
  end
  return nil
end

-- The next boss of the plan in use, or nil after saying why there is none.
---@return RaidNightPlan?, integer?
local function bossToFight()
  local plan = Current.plan
  if not plan then
    Text.say("There is no plan now. Reset the test to get it back.")
    return nil
  end
  local number = nextBoss(plan)
  if not number then
    Text.say(#plan.bosses == 0 and "This plan has no bosses." or "All bosses are down. Reset the test to start again.")
    return nil
  end
  return plan, number
end

-- Everyone is dead, or with `only` just that member, or with neither nobody.
---@param members RaidNightPretendMember[]
---@param everyone boolean
---@param only integer?
local function markDead(members, everyone, only)
  for i = 1, #members do
    members[i].dead = everyone or i == only
  end
end

-- One boss fight from pull to end, with the meter's numbers for it. The pretend clock moves on by its length.
---@param world RaidNightTestWorld
---@param plan RaidNightPlan
---@param number integer the boss's number in the plan
---@param seconds number
---@param kill boolean
---@return string name the boss's name
local function fight(world, plan, number, seconds, kill)
  local name, id, size = plan.bosses[number].n, TestMode.ENCOUNTER_BASE + number, #world.members
  local index = Current.index --[[@as RaidNightPlanIndex]]
  Events.pretend("ENCOUNTER_START", id, name, 3, size)
  world.ahead = world.ahead + seconds
  world.fights[#world.fights + 1] = World.fight(plan, index, world.members, name, seconds, kill)
  -- at a kill the last player of the raid lies dead; at a wipe everyone does
  markDead(world.members, not kill, size)
  Events.pretend("ENCOUNTER_END", id, name, 3, size, kill and 1 or 0)
  markDead(world.members, false)
  return name
end

---@param world RaidNightTestWorld
local function wipe(world)
  local plan, number = bossToFight()
  if plan and number then
    local name = fight(world, plan, number, TestMode.WIPE_SECONDS, false)
    world.last = "A wipe on " .. name .. ": see the Report tab."
  end
end

---@param world RaidNightTestWorld
local function kill(world)
  local plan, number = bossToFight()
  if plan and number then
    local name = fight(world, plan, number, TestMode.KILL_SECONDS, true)
    world.kills = world.kills + 1
    if #world.loot > 0 then
      world.loot = {} -- the loot window of the boss before is closed
      Events.pretend("LOOT_CLOSED")
    end
    world.last = name .. " died: see the Raid tab."
  end
end

-- The loot window opens on these items. One that was open closes first, as in the game.
---@param world RaidNightTestWorld
---@param slots RaidNightLootSlot[]
local function openLoot(world, slots)
  if #world.loot > 0 then
    Events.pretend("LOOT_CLOSED")
  end
  world.loot = slots
  Events.pretend("LOOT_OPENED", false, false)
end

-- The last boss's loot drops from a corpse the desk has not seen.
---@param world RaidNightTestWorld
---@param plan RaidNightPlan
local function newCorpse(world, plan)
  world.corpses = world.corpses + 1
  world.corpse = "Test-Corpse-" .. world.corpses
  world.dropped = world.kills
  openLoot(world, World.drops(plan, world.kills))
end

-- The plan to drop loot by, or nil after saying why nothing drops.
---@param world RaidNightTestWorld
---@return RaidNightPlan?
local function planToDropBy(world)
  if not Current.plan then
    Text.say("There is no plan now. Reset the test to get it back.")
  elseif world.kills == 0 then
    Text.say("No boss has died yet. Let the next boss die first.")
  else
    return Current.plan
  end
  return nil
end

-- The boss's loot drops, and after that the same loot window opens again with what is left in it.
---@param world RaidNightTestWorld
local function drop(world)
  local plan = planToDropBy(world)
  if not plan then
    return
  end
  if world.dropped ~= world.kills then
    newCorpse(world, plan)
    world.last = Text.plural(#world.loot, "item") .. " dropped: see the Loot tab."
  elseif #world.loot == 0 then
    Text.say("This boss's loot is all handed out. Let the next boss die, or drop it from another corpse.")
  else
    openLoot(world, world.loot)
    world.last = "The loot is open again: see the Loot tab."
  end
end

-- The same items drop once more, from another corpse: what was rolled or held back for the first is not for this one.
---@param world RaidNightTestWorld
local function again(world)
  local plan = planToDropBy(world)
  if plan then
    newCorpse(world, plan)
    world.last = "The same loot dropped from another corpse: see the Loot tab."
  end
end

---@type table<RaidNightTestStep, fun(world: RaidNightTestWorld)>
local STEPS = {
  join = function(world)
    if #world.waiting == 0 then
      Text.say("Everyone of the test raid is here already.")
      return
    end
    local names = World.join(world)
    note(Text.list(names) .. (#names == 1 and " joins the raid." or " join the raid."))
    Events.pretend("GROUP_ROSTER_UPDATE")
    world.last = Text.plural(#names, "player") .. " joined: see the Raid tab."
  end,
  check = function(world)
    Events.pretend("READY_CHECK_FINISHED", false)
    world.last = "A ready check finished: see the Report tab."
  end,
  wipe = wipe,
  kill = kill,
  drop = drop,
  again = again,
  full = function(world)
    world.refuse = true
    world.last = "The next hand-over fails: bags full."
  end,
  rolls = function(world)
    local roll = Desk.roll
    if not roll then
      Text.say("No roll is going. Start one on the Loot tab first.")
      return
    end
    local rollers, outsider = World.rollers(roll, world.members)
    local rolls = World.rolls(rollers, not world.tied and #rollers >= 2, math.random, not roll.allowed)
    world.tied = world.tied or #rollers >= 2
    if roll.allowed and outsider then
      table.insert(rolls, 1, { name = outsider, value = 100 }) -- did not reserve it: must not count
    end
    local format = Api.chatFormats().roll
    for i = 1, #rolls do
      local line = Text.fillFormat(format, rolls[i].name, rolls[i].value, 1, rolls[i].high or 100)
      note(line)
      Events.pretend("CHAT_MSG_SYSTEM", line)
    end
    world.last = Text.plural(#rolls, "player") .. " rolled: see the Loot tab."
  end,
}

-- Carries out one button of the Test tab.
---@param step RaidNightTestStep
function TestMode.run(step)
  local world = State.world
  if not world then
    return
  end
  if step == "leave" then
    TestMode.leave()
  elseif step == "reset" then
    TestMode.reset()
  elseif STEPS[step] then
    STEPS[step](world)
    Events.emit("roster")
  end
end
