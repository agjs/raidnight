-- The Raid tab. A leader or an assistant in the group sees the groups as the plan wants them for the next boss,
-- and the button that sorts the raid into them. Anyone else sees their own night (Views.player.utils.lua).
-- Who is missing is on the Invites tab; the plan's own buttons are on the Leader tab.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesGroups
local Groups = ns.module("Features.Groups")

local add, say = Parts.add, Parts.say

---@param players RaidNightPlanPlayer[]
---@return string[]
local function names(players)
  local out = {}
  for i = 1, #players do
    out[i] = Plan.fullName(players[i])
  end
  return out
end

-- The first boss of the plan that the session has not seen die, or nil when all are down.
---@param plan RaidNightPlan
---@param index RaidNightPlanIndex
---@param session RaidNightSession?
---@return number?
function Views.nextBoss(plan, index, session)
  local dead = {}
  if session then
    for i = 1, #session.pulls do
      local pull = session.pulls[i]
      local number = pull.kill and Plan.bossNumber(index, pull.name)
      if number then
        dead[number] = true
      end
    end
  end
  for i = 1, #plan.bosses do
    if not dead[i] then
      return i
    end
  end
  return nil
end

-- One sentence for raid chat about who swaps before a boss, or nil when nobody does.
---@param plan RaidNightPlan
---@param bossNumber number
---@return string?
function Views.changesText(plan, bossNumber)
  local changes = Plan.changes(plan, bossNumber - 1, bossNumber)
  if #changes.out == 0 and #changes["in"] == 0 then
    return nil
  end
  local parts = {}
  if #changes.out > 0 then
    parts[#parts + 1] = Text.list(names(changes.out)) .. (#changes.out == 1 and " sits out" or " sit out")
  end
  if #changes["in"] > 0 then
    parts[#parts + 1] = Text.list(names(changes["in"])) .. (#changes["in"] == 1 and " comes in" or " come in")
  end
  return "For " .. plan.bosses[bossNumber].n .. ": " .. table.concat(parts, ", ") .. "."
end

-- What every tab that needs a plan shows without one.
---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.noPlan(ctx)
  local buttons = { { text = "Paste the raid plan", action = { type = "import" }, style = "primary" } }
  if not ctx.inGroup and not ctx.testing then
    buttons[2] = { text = "Try it with a pretend raid", action = { type = "tour", move = "start" } }
  end
  return {
    { kind = "empty", text = "No raid plan yet. Copy it on the raid's page, then paste it here.", buttons = buttons },
  }
end

---@param left number[][]?
---@param right number[][]?
---@return boolean
local function sameSeats(left, right)
  if not left or not right or #left ~= #right then
    return left == right
  end
  for group = 1, #left do
    if table.concat(left[group], ",") ~= table.concat(right[group], ",") then
      return false
    end
  end
  return true
end

-- Whether the groups of this boss are its own: false when every boss has the same ones, or none has any.
---@param plan RaidNightPlan
---@return boolean
local function groupsDiffer(plan)
  for i = 2, #plan.bosses do
    if not sameSeats(plan.bosses[1].g, plan.bosses[i].g) then
      return true
    end
  end
  return false
end

-- The small heading of the tab: whose groups these are.
---@param plan RaidNightPlan
---@param bossNumber number?
---@return string
local function heading(plan, bossNumber)
  if not bossNumber then
    return #plan.bosses == 0 and "Groups" or "All bosses are down"
  elseif not groupsDiffer(plan) then
    return "Groups"
  end
  return "Groups \194\183 for " .. plan.bosses[bossNumber].n .. ", boss " .. bossNumber .. " of " .. #plan.bosses
end

-- The groups as boxes, the first to the last that has someone: every member in the group they belong in, with
-- where they sit now when that is elsewhere.
---@param ctx RaidNightViewContext
---@param placed table<integer, integer> raid index to the group to show the member in
---@param markMe boolean? the player's own seat is marked
---@return RaidNightGroupBox[]
function Views.groupBoxes(ctx, placed, markMe)
  local out, last = {}, 0
  for i = 1, #ctx.members do
    last = math.max(last, placed[ctx.members[i].index] or 0)
  end
  for number = 1, last do
    out[number] = { number = number, seats = {} }
  end
  for i = 1, #ctx.members do
    local member = ctx.members[i]
    local group = placed[member.index]
    if group then
      local seats = out[group].seats
      seats[#seats + 1] = {
        name = member.name,
        class = member.class,
        role = Parts.roleOf(ctx, member.name),
        from = member.group ~= group and member.group or nil,
        you = markMe and member.name == ctx.me or nil,
      }
    end
  end
  return out
end

-- The groups as they are in the raid right now.
---@param ctx RaidNightViewContext
---@param markMe boolean?
---@return RaidNightGroupBox[]
function Views.liveGroups(ctx, markMe)
  local placed = {}
  for i = 1, #ctx.members do
    placed[ctx.members[i].index or 0] = ctx.members[i].group
  end
  return Views.groupBoxes(ctx, placed, markMe)
end

-- How the raid stands against the planned groups, and the button that sorts it.
---@param blocks RaidNightBlock[]
---@param ctx RaidNightPlanContext
---@param bossNumber number
---@param wanted RaidNightWanted
local function planned(blocks, ctx, bossNumber, wanted)
  local wrong = Groups.misplaced(wanted, ctx.members)
  local note = ctx.sorting and "Sorting" or (wrong == 0 and "As planned" or (wrong .. " to move"))
  local button
  if wrong > 0 and not ctx.sorting then
    button = { text = "Sort the groups", action = { type = "sort", boss = bossNumber }, style = "primary" }
  end
  add(blocks, { kind = "line", pill = { text = note }, button = button })
  add(blocks, { kind = "groups", groups = Views.groupBoxes(ctx, wanted) })
end

---@param ctx RaidNightPlanContext
---@return RaidNightBlock[]
local function leading(ctx)
  local blocks = {}
  local lineup = Views.lineup(ctx)
  local bossNumber = lineup.boss
  add(blocks, { kind = "caption", text = heading(ctx.plan, bossNumber), bar = Parts.attendance(ctx, lineup) })
  local wanted = bossNumber and ctx.inRaid and Groups.wanted(ctx.plan, ctx.index, bossNumber, ctx.members)
  if bossNumber and wanted then
    planned(blocks, ctx, bossNumber, wanted)
  elseif ctx.inRaid then
    local why = bossNumber and "This plan has no groups for this boss. These are the groups as they are."
      or "These are the groups as they are."
    add(blocks, { kind = "line", parts = { say(why, "muted") } })
    add(blocks, { kind = "groups", groups = Views.liveGroups(ctx) })
  else
    add(blocks, { kind = "line", parts = { say("Groups are sorted in a raid: this is a party.", "muted") } })
  end
  return blocks
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.raid(ctx)
  if not ctx.plan then
    return Views.noPlan(ctx)
  end
  if ctx.inGroup and ctx.canLead then
    return leading(ctx --[[@as RaidNightPlanContext]])
  end
  return Views.playerRaid(ctx --[[@as RaidNightPlanContext]])
end
