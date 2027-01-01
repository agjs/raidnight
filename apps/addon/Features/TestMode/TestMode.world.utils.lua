-- Test mode: the pretend raid, built from a plan. Pure.
---@class RaidNightTestWorld: RaidNightPretendWorld
---@field waiting RaidNightPretendMember[] players of the plan who have not joined yet
---@field kills integer how many bosses have died
---@field dropped integer the number of the kill whose loot dropped last
---@field corpses integer how many corpses have dropped loot
---@field tied boolean? a tie has been shown
---@field sample boolean? built from the sample plan
---@field last string? what the last step did, for the Test tab

---@class RaidNightTestRoll
---@field name string
---@field value integer
---@field high integer? 99 for an off-spec roll (/roll 99); a plain roll has none

local _, ns = ...
---@class FeaturesTestMode
local TestMode = ns.module("Features.TestMode")
---@class FeaturesTestModeWorld
local World = ns.module("Features.TestMode.World")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

---@type string[][]
local BUFFS = { { "Flask of the Titans", "Well Fed" }, { "Well Fed" }, {} }

-- The plan a test runs on: a clean copy of the loaded one, or the sample. Its raid id is the test's own.
---@param loaded RaidNightPlan?
---@return RaidNightPlan plan
---@return boolean sample
function World.plan(loaded)
  local plan = loaded and Plan.read(loaded)
  local sample = plan == nil
  plan = plan or Plan.read(TestMode.SAMPLE) --[[@as RaidNightPlan]]
  plan.raid.id = TestMode.RAID_ID
  return plan, sample
end

-- The numbers of the players who are not there when the test starts: the last ones of the first boss's
-- line-up, never the player, and never the whole line-up.
---@param plan RaidNightPlan
---@param own integer?
---@return table<integer, true>
local function missingNumbers(plan, own)
  local missing = {}
  local playing = plan.bosses[1] and plan.bosses[1]["in"] or {}
  local left = math.min(TestMode.MISSING, #playing - 1)
  for i = #playing, 1, -1 do
    if left > 0 and playing[i] ~= own then
      missing[playing[i]] = true
      left = left - 1
    end
  end
  return missing
end

-- Deals the members into groups from the back of the list, so that hardly anyone sits where the plan wants.
---@param members RaidNightPretendMember[]
local function scramble(members)
  local perGroup = math.max(2, math.min(Plan.GROUP_SIZE, math.ceil(#members / 3)))
  for i = 1, #members do
    members[i].group = math.floor((#members - i) / perGroup) + 1
  end
end

---@param members RaidNightPretendMember[]
---@return table<string, string[]>
local function buffs(members)
  local out = {}
  for i = 1, #members do
    out[members[i].name] = BUFFS[(i - 1) % #BUFFS + 1]
  end
  return out
end

-- The pretend raid for a plan: its players in scrambled groups with the player as leader, and a few of the
-- first boss's players still to come. A player who is not in the plan leads it as a guest.
---@param plan RaidNightPlan
---@param index RaidNightPlanIndex
---@param playerName string?
---@return RaidNightTestWorld
function World.build(plan, index, playerName)
  local own = Plan.find(index, playerName)
  local missing = missingNumbers(plan, own)
  local members, waiting = {}, {}
  if not own then
    members[1] = { name = playerName or "You", group = 1, rank = 2 }
  end
  for number = 1, math.min(#plan.players, TestMode.MAX_RAID - #members) do
    local player = plan.players[number]
    local list = missing[number] and waiting or members
    list[#list + 1] = { name = Plan.fullName(player), class = player.c, group = 1, rank = number == own and 2 or 0 }
  end
  scramble(members)
  return {
    members = members,
    waiting = waiting,
    loot = {},
    buffs = buffs(members),
    fights = {},
    ahead = 0,
    kills = 0,
    dropped = 0,
    corpses = 0,
    held = { chat = 0, addon = 0, invites = 0, moves = 0, given = 0 },
  }
end

---@param members RaidNightPretendMember[]
---@return integer
local function groupWithRoom(members)
  local size = {}
  for i = 1, #members do
    size[members[i].group] = (size[members[i].group] or 0) + 1
  end
  for group = 1, Plan.MAX_GROUPS do
    if (size[group] or 0) < Plan.GROUP_SIZE then
      return group
    end
  end
  return Plan.MAX_GROUPS
end

-- The waiting players join, each in the first group with room, as the game seats them. Returns their names.
---@param world RaidNightTestWorld
---@return string[]
function World.join(world)
  local names = {}
  for i = 1, #world.waiting do
    local member = world.waiting[i]
    member.group = groupWithRoom(world.members)
    world.members[#world.members + 1] = member
    names[i] = member.name
  end
  world.waiting = {}
  return names
end

---@param id integer
---@param name string
---@return string
function World.link(id, name)
  return "|cffa335ee|Hitem:" .. id .. ":0:0:0:0:0:0:0|h[" .. name .. "]|h|r"
end

-- What the boss that died as number `kill` of the night drops: one reserved item, one held item and one item for
-- sale, as far as the plan has them, taken in turn, and one item the plan says nothing about.
---@param plan RaidNightPlan
---@param kill integer
---@return RaidNightLootSlot[]
function World.drops(plan, kill)
  local slots, seen = {}, {}
  local function add(item)
    if item and not seen[item.i] then
      seen[item.i] = true
      slots[#slots + 1] = { slot = #slots + 1, link = World.link(item.i, item.n), quality = 4 }
    end
  end
  for _, list in ipairs({ plan.reserves, plan.holds, plan.sales }) do
    add(list[(kill - 1) % math.max(1, #list) + 1])
  end
  add({ i = TestMode.FREE_ITEM + kill, n = "Test item nobody reserved" })
  return slots
end

-- Who dies in a pretend fight, a row for each death. A wipe kills everyone, and the second player twice: they
-- were brought back and fell again. At a kill the last two players die once each.
---@param members RaidNightPretendMember[]
---@param kill boolean
---@return [string, number][]
function World.deaths(members, kill)
  local rows = {}
  for i = kill and math.max(1, #members - 1) or 1, #members do
    rows[#rows + 1] = { members[i].name, 1 }
  end
  if not kill and members[2] then
    rows[#rows + 1] = { members[2].name, 1 }
  end
  return rows
end

-- What the meter holds for one fight: damage for everyone but the healers, healing for those, and who died.
---@param plan RaidNightPlan
---@param index RaidNightPlanIndex
---@param members RaidNightPretendMember[]
---@param bossName string
---@param seconds number
---@param kill boolean
---@return RaidNightPretendFight
function World.fight(plan, index, members, bossName, seconds, kill)
  local totals = { dmg = {}, heal = {}, taken = {} }
  for i = 1, #members do
    local name = members[i].name
    local number = Plan.find(index, name)
    local kind = number and plan.players[number].r == "healer" and "heal" or "dmg"
    totals[kind][#totals[kind] + 1] = { name, seconds * (900 - i * 12) }
    totals.taken[#totals.taken + 1] = { name, seconds * (60 + i) }
  end
  return { name = bossName, seconds = seconds, totals = totals, died = World.deaths(members, kill) }
end

---@param roll RaidNightRoll
---@param name string
---@return boolean
local function mayRoll(roll, name)
  if not roll.allowed then
    return true
  end
  for i = 1, #roll.allowed do
    if Text.sameName(roll.allowed[i], name) then
      return true
    end
  end
  return false
end

-- Who rolls for the roll that is going on: the players in the raid who may (three of them at most for an open
-- roll), and for a reserve roll one player who may not, whose roll the desk must leave out.
---@param roll RaidNightRoll
---@param members RaidNightPretendMember[]
---@return string[] rollers
---@return string? outsider
function World.rollers(roll, members)
  local rollers, outsider = {}, nil
  for i = 1, #members do
    local name = members[i].name
    if not mayRoll(roll, name) then
      outsider = outsider or name
    elseif roll.allowed or #rollers < 3 then
      rollers[#rollers + 1] = name
    end
  end
  return rollers, outsider
end

-- A roll for each name, no two alike, except that with `tie` the first two share the highest. With `offSpec` the
-- last of three or more rolls for off spec, so a roll that anyone may roll on shows both kinds.
---@param names string[]
---@param tie boolean
---@param random fun(low: integer, high: integer): integer
---@param offSpec boolean?
---@return RaidNightTestRoll[]
function World.rolls(names, tie, random, offSpec)
  local rolls, used = {}, {}
  for i = 1, #names do
    local value = random(1, 89)
    while used[value] do
      value = value % 89 + 1
    end
    used[value] = true
    rolls[i] = { name = names[i], value = value }
  end
  if tie and #rolls >= 2 then
    rolls[1].value, rolls[2].value = 95, 95
  end
  if offSpec and #rolls >= 3 then
    rolls[#rolls].high = 99
  end
  return rolls
end
