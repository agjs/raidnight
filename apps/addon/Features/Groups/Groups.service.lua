-- Groups: puts the raid into the in-game groups the site planned for a boss, on the leader's click.
--
-- The planning half is pure: `Groups.wanted` says which group each raid member belongs in, and `Groups.pass` turns
-- that into one round of moves and swaps. This file is the running half: it asks the game for one round, waits for
-- the game to report the new groups, and plans again from what is really there, until nothing is left to move. It
-- never assumes a move worked.
---@class RaidNightGroupRun
---@field boss integer
---@field rounds integer
---@field token integer
---@field stalls integer
---@field left integer?

local _, ns = ...
---@class FeaturesGroups
local Groups = ns.module("Features.Groups")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")

---@type RaidNightGroupRun?
local run -- { boss, rounds, token, stalls, left } while a sort is going on

---@param message string?
local function finish(message)
  run = nil
  Scheduler.cancel("groups")
  if message then
    Text.say(message)
  end
  Events.emit("roster")
end

-- Why the groups cannot be sorted right now, as a sentence, or nil when they can.
---@param bossNumber integer
---@return string?
function Groups.blocked(bossNumber)
  local plan = Current.plan
  if not plan then
    return "There is no raid plan yet."
  end
  if not Plan.groups(plan, bossNumber) then
    return "This plan has no groups for that boss. Copy the plan from the raid's page again."
  end
  if not Api.inRaid() then
    return "You are not in a raid group."
  end
  if not Api.canLead() then
    return "Only the raid leader or an assistant can move players."
  end
  if Api.inCombat() then
    return "Players cannot be moved during a fight."
  end
  return nil
end

---@type fun()
local step

local function wait()
  ---@cast run -? -- only `step` calls this, past its `if not run`
  local token = run.token + 1
  run.token = token
  Scheduler.after(Groups.GIVE_UP_SECONDS, function()
    if run and run.token == token then
      step()
    end
  end)
end

-- as many wrong as after the round before: the game did not take the moves. Once may be chance (someone
-- joined in between); twice in a row ends the run.
---@param left integer
local function countStall(left)
  ---@cast run -?
  run.stalls = (run.left ~= nil and left >= run.left) and (run.stalls + 1) or 0
end

---@param changes RaidNightGroupChange[]
local function carryOut(changes)
  for i = 1, #changes do
    local change = changes[i]
    if change.kind == "swap" then
      Api.swapGroups(change.a, change.b)
    else
      Api.moveToGroup(change.index, change.group)
    end
  end
end

step = function()
  if not run then
    return
  end
  local why = Groups.blocked(run.boss)
  if why then
    return finish(why)
  end
  local members = Api.members()
  local wanted = Groups.wanted(Current.plan, Current.index, run.boss, members)
  ---@cast wanted -?
  local left = Groups.misplaced(wanted, members)
  if left == 0 then
    return finish("The groups are as planned.")
  end
  local changes = Groups.pass(wanted, members)
  countStall(left)
  if #changes == 0 or run.stalls >= 2 or run.rounds >= Groups.MAX_ROUNDS then
    return finish(Text.plural(left, "player") .. " could not be moved. Move them by hand.")
  end
  run.rounds = run.rounds + 1
  run.left = left
  carryOut(changes)
  wait()
end

-- Starts sorting the raid into the groups of one boss. Returns true, or false and a sentence.
---@param bossNumber integer
---@return boolean, string?
function Groups.sort(bossNumber)
  if run then
    return false, "The groups are being sorted already."
  end
  local why = Groups.blocked(bossNumber)
  if why then
    return false, why
  end
  run = { boss = bossNumber, rounds = 0, token = 0, stalls = 0 }
  step()
  return true
end

-- Ends a sort that is going on, without a word.
function Groups.stop()
  if run then
    finish()
  end
end

---@return boolean
function Groups.running()
  return run ~= nil
end

function Groups.init()
  Events.on("GROUP_ROSTER_UPDATE", function()
    if run then
      run.token = run.token + 1 -- the give-up timer of this round no longer applies
      Scheduler.debounce("groups", Groups.SETTLE_SECONDS, step)
    end
  end)
end
