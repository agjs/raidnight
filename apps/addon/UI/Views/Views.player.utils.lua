-- The Raid tab of a player who does not lead: what the night holds for them. Their reserves with the boss that
-- drops each, what is held for them, the bosses they sit out, and the groups as they are in the raid right now.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

local add, say = Parts.add, Parts.say

---@type table<RaidNightRole, string>
local ROLE_WORD = { tank = "Tank", healer = "Healer", melee = "Melee", ranged = "Ranged" }

-- An item of the plan as a line: its name (the game's tooltip on hover), then the boss that drops it when the
-- plan says which.
---@param plan RaidNightPlan
---@param label string?
---@param item RaidNightPlanReserve|RaidNightPlanHold
---@param times integer how many of the player's reserves are on it
---@return RaidNightBlock
local function itemLine(plan, label, item, times)
  local parts = { say(item.n, "epic") }
  local boss = Plan.bossAt(plan, item.b)
  if boss then
    parts[2] = say(" \194\183 " .. boss, "muted")
  end
  return {
    kind = "line",
    label = label or "",
    parts = parts,
    pill = times > 1 and { text = "\195\151" .. times } or nil,
    item = { id = item.i, name = item.n },
  }
end

-- The panel about the player: one line for each thing the plan says about them.
---@param plan RaidNightPlan
---@param number integer the player's number in the plan
---@return RaidNightBlock[]
local function ownRows(plan, number)
  local rows = {}
  local reserved, held = Plan.itemsOf(plan, number)
  for i = 1, #reserved do
    add(rows, itemLine(plan, i == 1 and "Your reserves" or nil, reserved[i].item, reserved[i].times))
  end
  if #reserved == 0 then
    add(rows, { kind = "line", label = "Your reserves", parts = { say("None in this plan", "muted") } })
  end
  for i = 1, #held do
    add(rows, itemLine(plan, i == 1 and "Held for you" or nil, held[i], 1))
  end
  local sitsOut = Plan.sitsOut(plan, number)
  if #sitsOut > 0 then
    add(rows, { kind = "line", label = "You sit out", parts = { say(Text.list(sitsOut), "ivory") } })
  end
  return rows
end

---@param blocks RaidNightBlock[]
---@param ctx RaidNightPlanContext
local function groups(blocks, ctx)
  if ctx.inRaid then
    add(blocks, { kind = "section", text = "Groups", note = "As they are in the raid right now" })
    add(blocks, { kind = "groups", groups = Views.liveGroups(ctx, true) })
  else
    local why = ctx.inGroup and "Groups are for a raid: this is a party." or "Join the raid group to see the groups."
    add(blocks, { kind = "line", parts = { say(why, "muted") } })
  end
end

---@param ctx RaidNightPlanContext
---@return RaidNightBlock[]
function Views.playerRaid(ctx)
  local plan = ctx.plan
  local number = ctx.me and Plan.find(ctx.index, ctx.me)
  local player = number and plan.players[number]
  local blocks = {}
  local who = player and (player.n .. (player.r and (" \194\183 " .. ROLE_WORD[player.r]) or "")) or plan.raid.name
  add(blocks, { kind = "caption", text = who, bar = Parts.attendance(ctx, Views.lineup(ctx)) })
  if number then
    add(blocks, { kind = "panel", rows = ownRows(plan, number) })
  else
    local none =
      { kind = "line", parts = { say("You are not in this plan: it has nothing reserved for you.", "muted") } }
    add(blocks, { kind = "panel", rows = { none } })
  end
  groups(blocks, ctx)
  return blocks
end
