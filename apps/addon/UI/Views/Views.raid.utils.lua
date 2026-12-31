-- The Raid tab: the next boss, who is here, the groups as the plan wants them, and who swaps.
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

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
local function noPlan(ctx)
  local buttons = { { text = "Paste the raid plan", action = { type = "import" }, style = "primary" } }
  if not ctx.inGroup and not ctx.testing then
    buttons[2] = { text = "Try it with a pretend raid", action = { type = "tour", move = "start" } }
  end
  return {
    { kind = "empty", text = "No raid plan yet. Copy it on the raid's page, then paste it here.", buttons = buttons },
  }
end

-- The one thing the tab is about: the next boss, and beside it how many of its players are here.
---@param blocks RaidNightBlock[]
---@param ctx RaidNightPlanContext
---@param bossNumber number?
---@param missing integer? how many of the boss's players are not here; nil outside a group
local function hero(blocks, ctx, bossNumber, missing)
  local plan = ctx.plan
  if #plan.bosses == 0 then
    add(blocks, { kind = "hero", label = "Raid plan", text = plan.raid.name })
  elseif bossNumber then
    local playing = #plan.bosses[bossNumber]["in"]
    add(blocks, {
      kind = "hero",
      label = "Next boss \194\183 " .. bossNumber .. " of " .. #plan.bosses,
      text = plan.bosses[bossNumber].n,
      note = missing and ((playing - missing) .. " of " .. playing .. " here") or nil,
    })
  else
    add(blocks, { kind = "hero", label = "Next boss", text = "All bosses are down" })
  end
end

-- One line per player with one button: what a leader presses to stop inviting a player, or to invite them again.
---@param blocks RaidNightBlock[]
---@param players RaidNightPlanPlayer[]
---@param label string
---@param text string
---@param action "skip"|"unskip"
local function onePerPlayer(blocks, players, label, text, action)
  local people = Parts.players(players)
  for i = 1, #people do
    add(blocks, {
      kind = "line",
      label = label,
      parts = Parts.people({ people[i] }),
      button = { text = text, action = { type = action, name = people[i].name } },
    })
  end
end

-- Who is missing. A member reads their names in one line. A leader gets the count with the button that invites
-- them, then every missing player on a line of their own with "Skip", and the skipped ones with "Invite again": a
-- skipped player is neither invited nor counted as missing.
---@param blocks RaidNightBlock[]
---@param ctx RaidNightPlanContext
---@param missing RaidNightPlanPlayer[]
local function absent(blocks, ctx, missing)
  local wanted, skipped = Plan.withoutSkipped(missing, ctx.canLead and ctx.skipped or nil)
  if #wanted > 0 then
    local invite = { text = "Invite", action = { type = "invite", names = names(wanted) } }
    add(blocks, {
      kind = "line",
      label = #wanted .. " missing",
      parts = not ctx.canLead and Parts.people(Parts.players(wanted)) or nil, -- a leader's lines below name them
      button = ctx.canLead and invite or nil,
    })
  end
  if ctx.canLead then
    onePerPlayer(blocks, wanted, "", "Skip", "skip")
    onePerPlayer(blocks, skipped, "Skipped", "Invite again", "unskip")
  end
end

-- A line of names for each thing that is not as planned, each with its count: who is missing, who is here but sits
-- this boss out, and who is in the group without a place in the plan. Nothing when all is as planned.
---@param blocks RaidNightBlock[]
---@param ctx RaidNightPlanContext
---@param compare { missing: RaidNightPlanPlayer[], sitting: RaidNightPlanPlayer[], unknown: string[] }
local function exceptions(blocks, ctx, compare)
  local sitting, unknown = compare.sitting, compare.unknown
  absent(blocks, ctx, compare.missing)
  if #sitting > 0 then
    local parts = Parts.people(Parts.players(sitting))
    add(blocks, { kind = "line", label = #sitting .. " sitting out", parts = parts })
  end
  if #unknown > 0 then
    local parts = Parts.people(Parts.allNamed(ctx, unknown))
    add(blocks, { kind = "line", label = #unknown .. " not in the plan", parts = parts })
  end
end

-- The groups as boxes: every member in the group they belong in, with where they sit now when that is elsewhere.
---@param wanted RaidNightWanted
---@param members RaidNightMember[]
---@return RaidNightGroupBox[]
local function boxes(wanted, members)
  local out, last = {}, 0
  for i = 1, #members do
    last = math.max(last, wanted[members[i].index] or 0)
  end
  for number = 1, last do
    out[number] = { number = number, seats = {} }
  end
  for i = 1, #members do
    local member = members[i]
    local group = wanted[member.index]
    if group then
      local seats = out[group].seats
      local from = member.group ~= group and member.group or nil
      seats[#seats + 1] = { name = member.name, class = member.class, from = from }
    end
  end
  return out
end

---@param blocks RaidNightBlock[]
---@param ctx RaidNightPlanContext
---@param bossNumber number
local function groups(blocks, ctx, bossNumber)
  local wanted = ctx.inRaid and Groups.wanted(ctx.plan, ctx.index, bossNumber, ctx.members)
  if not wanted then
    return
  end
  local wrong = Groups.misplaced(wanted, ctx.members)
  local note = ctx.sorting and "Sorting" or (wrong == 0 and "As planned" or (wrong .. " to move"))
  local button
  if wrong > 0 and ctx.canLead and not ctx.sorting then
    button = { text = "Sort the groups", action = { type = "sort", boss = bossNumber }, style = "primary" }
  end
  add(blocks, { kind = "section", text = "Groups", note = note, button = button })
  add(blocks, { kind = "groups", groups = boxes(wanted, ctx.members) })
end

-- Who leaves and who comes in before this boss, by first name and two a side at most, and the button that
-- tells the raid.
---@param blocks RaidNightBlock[]
---@param ctx RaidNightPlanContext
---@param bossNumber number
local function swaps(blocks, ctx, bossNumber)
  local sentence = bossNumber > 1 and Views.changesText(ctx.plan, bossNumber)
  if not sentence then
    return
  end
  local changes = Plan.changes(ctx.plan, bossNumber - 1, bossNumber)
  local parts = {}
  if #changes.out > 0 then
    Parts.join(parts, Parts.people(Parts.short(Parts.players(changes.out)), 2))
    parts[#parts + 1] = say(" out", "muted")
  end
  if #changes["in"] > 0 then
    parts[#parts + 1] = #parts > 0 and say(", ", "muted") or nil
    Parts.join(parts, Parts.people(Parts.short(Parts.players(changes["in"])), 2))
    parts[#parts + 1] = say(" in", "muted")
  end
  local tell = { text = "Tell the raid", action = { type = "say", text = sentence } }
  add(blocks, { kind = "line", label = "Swaps", parts = parts, button = ctx.canLead and tell or nil })
end

---@param blocks RaidNightBlock[]
---@param ctx RaidNightPlanContext
---@param bossNumber number?
local function roster(blocks, ctx, bossNumber)
  if not ctx.inGroup then
    hero(blocks, ctx, bossNumber)
    add(blocks, { kind = "line", parts = { say("Join the raid group to see who is here.", "muted") } })
  elseif bossNumber then
    local compare = Plan.compare(ctx.plan, ctx.index, bossNumber, ctx.members)
    hero(blocks, ctx, bossNumber, #compare.missing)
    exceptions(blocks, ctx, compare)
    groups(blocks, ctx, bossNumber)
    swaps(blocks, ctx, bossNumber)
  else
    hero(blocks, ctx, bossNumber)
  end
end

-- Where the plan came from, and what can be done with it.
---@param blocks RaidNightBlock[]
---@param ctx RaidNightViewContext
local function footer(blocks, ctx)
  local buttons = {}
  if ctx.from == "site" and ctx.canLead and ctx.inGroup then
    buttons[#buttons + 1] = { text = "Send to the raid", action = { type = "share" } }
  end
  buttons[#buttons + 1] = { text = "Paste a newer plan", action = { type = "import" } }
  local text = ctx.from == "site" and "Pasted from the site." or ("Sent by " .. tostring(ctx.from) .. ".")
  add(blocks, { kind = "gap" })
  add(blocks, { kind = "action", text = text, buttons = buttons })
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.raid(ctx)
  if not ctx.plan then
    return noPlan(ctx)
  end
  local blocks = {}
  local planned = ctx --[[@as RaidNightPlanContext]]
  local bossNumber = Views.nextBoss(planned.plan, planned.index, ctx.session)
  roster(blocks, planned, bossNumber)
  footer(blocks, ctx)
  return blocks
end
