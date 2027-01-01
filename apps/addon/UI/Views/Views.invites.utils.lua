-- The Invites tab, for a leader or an assistant: who of the next boss's players is not here yet, by role, one line
-- each with Invite and Skip, the button that invites all of them at once, and the players the leader skipped. A
-- skipped player is neither invited nor listed as not here. Only a click invites anyone.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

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

---@type { icon: RaidNightRoleIcon, text: string }[]
local ROLES = {
  { icon = "tank", text = "Tanks" },
  { icon = "healer", text = "Healers" },
  { icon = "damage", text = "Damage" },
}

---@param player RaidNightPlanPlayer
---@return RaidNightRoleIcon
local function roleOf(player)
  return Parts.role(player.r) or "damage"
end

-- The same players with the tanks first, then the healers, then everyone else, and how many there are of each.
---@param players RaidNightPlanPlayer[]
---@return RaidNightPlanPlayer[] sorted
---@return table<RaidNightRoleIcon, integer> counts
local function byRole(players)
  local sorted, counts = {}, {}
  for _, role in ipairs(ROLES) do
    local before = #sorted
    for i = 1, #players do
      if roleOf(players[i]) == role.icon then
        sorted[#sorted + 1] = players[i]
      end
    end
    counts[role.icon] = #sorted - before
  end
  return sorted, counts
end

-- One player as a line: class tile, name in the class's colour, and the buttons.
---@param player RaidNightPlanPlayer
---@param buttons RaidNightButton[]
---@return RaidNightBlock
local function playerLine(player, buttons)
  local parts = { { text = Plan.fullName(player), class = player.c } }
  return { kind = "line", tile = player.c or "", parts = parts, buttons = buttons, dense = true }
end

-- The heading over the players of one role.
---@param icon RaidNightRoleIcon
---@param count integer
---@return RaidNightBlock
local function roleHead(icon, count)
  for _, role in ipairs(ROLES) do
    if role.icon == icon then
      return { kind = "tier", text = role.text, note = tostring(count) }
    end
  end
  return { kind = "tier", text = "", note = tostring(count) }
end

-- The players of a long list that are shown, from where the mouse wheel left it, under the heading of their role,
-- and what to say about the rest.
---@param players RaidNightPlanPlayer[]
---@param counts table<RaidNightRoleIcon, integer>
---@param from integer how many lines the list is paged down
---@return RaidNightBlock[] rows
---@return string? more
local function page(players, counts, from)
  local first = math.max(0, math.min(from, #players - Views.INVITE_ROWS))
  local last = math.min(#players, first + Views.INVITE_ROWS)
  local rows, role = {}, nil
  for i = first + 1, last do
    local name = Plan.fullName(players[i])
    if roleOf(players[i]) ~= role then
      role = roleOf(players[i])
      add(rows, roleHead(role, counts[role]))
    end
    add(
      rows,
      playerLine(players[i], {
        { text = "Skip", action = { type = "skip", name = name }, style = "ghost" },
        { text = "Invite", action = { type = "inviteOne", name = name } },
      })
    )
  end
  if last < #players then
    return rows, (#players - last) .. " more below: scroll to see them"
  end
  return rows, first > 0 and (first .. " more above") or nil
end

---@param ctx RaidNightPlanContext
---@param lineup RaidNightLineup
---@return RaidNightBlock
local function notHere(ctx, lineup)
  local wanted, counts = byRole(lineup.wanted)
  local rows, more = page(wanted, counts, ctx.paged and ctx.paged.invites or 0)
  if #wanted == 0 then
    local all = #lineup.skipped > 0 and "Everyone else is here." or "Everyone who plays this boss is here."
    rows = { { kind = "line", parts = { say(all, "muted") } } }
  end
  local invite = { type = "invite", names = names(wanted) }
  return {
    kind = "panel",
    text = "Not here yet \194\183 " .. #wanted,
    button = #wanted > 0 and { text = "Invite all " .. #wanted, action = invite, style = "primary" } or nil,
    rows = rows,
    more = more,
    wheel = #wanted > Views.INVITE_ROWS and "invites" or nil,
  }
end

---@param skipped RaidNightPlanPlayer[]
---@return RaidNightBlock
local function leftOut(skipped)
  local rows = {}
  for i = 1, #skipped do
    local action = { type = "unskip", name = Plan.fullName(skipped[i]) }
    add(rows, playerLine(skipped[i], { { text = "Invite again", action = action } }))
  end
  return {
    kind = "panel",
    text = "Skipped \194\183 " .. #skipped,
    note = "Left out of \226\128\156Invite all\226\128\157 for tonight",
    rows = rows,
  }
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.invites(ctx)
  if not ctx.plan then
    return Views.noPlan(ctx)
  end
  local planned = ctx --[[@as RaidNightPlanContext]]
  local lineup = Views.lineup(planned)
  local blocks = {}
  local count = lineup.boss and lineup.playing or #planned.plan.players
  local text = planned.plan.raid.name .. " \194\183 " .. count .. (count == 1 and " player" or " players")
  add(blocks, { kind = "caption", text = text, bar = Parts.attendance(ctx, lineup) })
  if not lineup.boss then
    local done = #planned.plan.bosses == 0 and "This plan has no bosses, so it names nobody to invite."
      or "All bosses are down: nobody is left to invite."
    add(blocks, { kind = "line", parts = { say(done, "muted") } })
    return blocks
  end
  add(blocks, notHere(planned, lineup))
  if #lineup.skipped > 0 then
    add(blocks, leftOut(lineup.skipped))
  end
  return blocks
end
