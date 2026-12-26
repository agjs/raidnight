-- The Raid tab: the plan in use, the next boss, who is here, the groups and who swaps.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsRows
local Rows = ns.module("UI.Views.Rows")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesGroups
local Groups = ns.module("Features.Groups")

local add = Rows.add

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

---@return RaidNightRow[]
local function noPlan()
  local rows = {}
  add(rows, { kind = "heading", text = "No raid plan yet" })
  add(rows, { kind = "note", text = "On the raid's page, press Copy for the addon. Then paste it here." })
  add(rows, { kind = "action", text = "Paste the raid plan", action = { type = "import" } })
  add(rows, { kind = "note", text = "In a raid whose leader uses Raid Night, the plan arrives by itself." })
  return rows
end

---@param rows RaidNightRow[]
---@param ctx RaidNightPlanContext
---@param bossNumber number?
local function header(rows, ctx, bossNumber)
  local plan = ctx.plan
  add(rows, { kind = "heading", text = plan.raid.name })
  add(rows, {
    kind = "note",
    text = ctx.from == "site" and "Pasted from the site." or ("Sent by " .. tostring(ctx.from) .. "."),
  })
  if #plan.bosses > 0 then
    add(
      rows,
      { kind = "line", text = "Next boss", right = bossNumber and plan.bosses[bossNumber].n or "All bosses are down" }
    )
  end
end

-- Who of the plan is missing, who is here but sits out, and who is in the group without a place.
---@param rows RaidNightRow[]
---@param ctx RaidNightPlanContext
---@param compare { missing: RaidNightPlanPlayer[], sitting: RaidNightPlanPlayer[], unknown: string[] }
local function attendance(rows, ctx, compare)
  add(rows, { kind = "gap" })
  add(rows, { kind = "line", text = "Missing", right = tostring(#compare.missing) })
  if #compare.missing > 0 then
    add(rows, { kind = "note", text = Text.list(names(compare.missing)) })
    if ctx.canLead then
      add(rows, {
        kind = "action",
        text = "Invite the missing players",
        action = { type = "invite", names = names(compare.missing) },
      })
    end
  end
  if #compare.sitting > 0 then
    add(rows, { kind = "line", text = "Here, but sitting this boss out", right = tostring(#compare.sitting) })
    add(rows, { kind = "note", text = Text.list(names(compare.sitting)) })
  end
  if #compare.unknown > 0 then
    add(rows, { kind = "line", text = "In the group, not in the plan", right = tostring(#compare.unknown) })
    add(rows, { kind = "note", text = Text.list(compare.unknown) })
  end
end

---@param rows RaidNightRow[]
---@param ctx RaidNightPlanContext
---@param bossNumber number
local function groups(rows, ctx, bossNumber)
  local wanted = ctx.inRaid and Groups.wanted(ctx.plan, ctx.index, bossNumber, ctx.members)
  if not wanted then
    return
  end
  local wrong = Groups.misplaced(wanted, ctx.members)
  add(rows, { kind = "gap" })
  add(rows, { kind = "line", text = "Groups", right = wrong == 0 and "As planned" or (wrong .. " to move") })
  if ctx.sorting then
    add(rows, { kind = "note", text = "Sorting the groups." })
  elseif wrong > 0 and ctx.canLead then
    add(rows, { kind = "action", text = "Sort the groups", action = { type = "sort", boss = bossNumber } })
  end
end

---@param rows RaidNightRow[]
---@param ctx RaidNightPlanContext
---@param bossNumber number
local function swaps(rows, ctx, bossNumber)
  local changes = bossNumber > 1 and Views.changesText(ctx.plan, bossNumber)
  if not changes then
    return
  end
  add(rows, { kind = "gap" })
  add(rows, { kind = "note", text = changes })
  if ctx.canLead then
    add(rows, { kind = "action", text = "Tell the raid", action = { type = "say", text = changes } })
  end
end

---@param rows RaidNightRow[]
---@param ctx RaidNightPlanContext
---@param bossNumber number?
local function roster(rows, ctx, bossNumber)
  if not ctx.inGroup then
    add(rows, { kind = "note", text = "Join the raid group to see who is here." })
  elseif bossNumber then
    attendance(rows, ctx, Plan.compare(ctx.plan, ctx.index, bossNumber, ctx.members))
    groups(rows, ctx, bossNumber)
    swaps(rows, ctx, bossNumber)
  end
end

---@param rows RaidNightRow[]
---@param ctx RaidNightViewContext
local function planActions(rows, ctx)
  add(rows, { kind = "gap" })
  if ctx.from == "site" and ctx.canLead and ctx.inGroup then
    add(rows, { kind = "action", text = "Send the plan to the raid", action = { type = "share" } })
  end
  add(rows, { kind = "action", text = "Paste a newer plan", action = { type = "import" } })
end

---@param ctx RaidNightViewContext
---@return RaidNightRow[]
function Views.raid(ctx)
  if not ctx.plan then
    return noPlan()
  end
  local rows = {}
  local planned = ctx --[[@as RaidNightPlanContext]]
  local bossNumber = Views.nextBoss(planned.plan, planned.index, ctx.session)
  header(rows, planned, bossNumber)
  roster(rows, planned, bossNumber)
  planActions(rows, ctx)
  return rows
end
