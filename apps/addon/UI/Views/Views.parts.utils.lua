-- The small pieces views are built from: a line's parts, names counted past the third, and buttons. Pure.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@class UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type CoreText
local Text = ns.module("Core.Text")

---@class RaidNightNamed
---@field name string
---@field class string?

---@param blocks RaidNightBlock[]
---@param block RaidNightBlock
function Parts.add(blocks, block)
  blocks[#blocks + 1] = block
end

---@param text string
---@param tone RaidNightTone?
---@return RaidNightPart
function Parts.say(text, tone)
  return { text = text, tone = tone }
end

-- Appends the parts of `more` to `parts`, and returns `parts`.
---@param parts RaidNightPart[]
---@param more RaidNightPart[]
---@return RaidNightPart[]
function Parts.join(parts, more)
  for i = 1, #more do
    parts[#parts + 1] = more[i]
  end
  return parts
end

-- Names as parts: "A", "A and B", "A, B and C", and past `limit` (three unless given) "A, B, C and 2 more".
---@param people RaidNightNamed[]
---@param limit integer?
---@return RaidNightPart[]
function Parts.people(people, limit)
  local parts = {}
  local shown = math.min(#people, limit or Views.MAX_NAMES)
  local more = #people - shown
  for i = 1, shown do
    if i > 1 then
      parts[#parts + 1] = Parts.say((i == shown and more == 0) and " and " or ", ", "muted")
    end
    parts[#parts + 1] = { text = people[i].name, class = people[i].class }
  end
  if more > 0 then
    parts[#parts + 1] = Parts.say(" and " .. more .. " more", "muted")
  end
  return parts
end

---@param players RaidNightPlanPlayer[]
---@return RaidNightNamed[]
function Parts.players(players)
  local out = {}
  for i = 1, #players do
    out[i] = { name = Plan.fullName(players[i]), class = players[i].c }
  end
  return out
end

-- A name with its class: from the plan when the plan knows the player, otherwise from the group.
---@param ctx RaidNightViewContext
---@param name string
---@return RaidNightNamed
function Parts.named(ctx, name)
  local number = ctx.plan and ctx.index and Plan.find(ctx.index, name)
  if number and ctx.plan then
    return { name = name, class = ctx.plan.players[number].c }
  end
  for i = 1, #(ctx.members or {}) do
    if ctx.members[i].name == name then
      return { name = name, class = ctx.members[i].class }
    end
  end
  return { name = name }
end

---@param ctx RaidNightViewContext
---@param names string[]
---@return RaidNightNamed[]
function Parts.allNamed(ctx, names)
  local out = {}
  for i = 1, #names do
    out[i] = Parts.named(ctx, names[i])
  end
  return out
end

-- The same people by their first names: for a line that has no room for more.
---@param people RaidNightNamed[]
---@return RaidNightNamed[]
function Parts.short(people)
  local out = {}
  for i = 1, #people do
    out[i] = { name = Text.firstWord(people[i].name), class = people[i].class }
  end
  return out
end

-- The text of parts, as a player reads it.
---@param parts RaidNightPart[]?
---@return string
function Parts.text(parts)
  local out = {}
  for index, part in ipairs(parts or {}) do
    out[index] = part.text
  end
  return table.concat(out)
end

-- The picture a role gets: both kinds of damage share one.
---@param role RaidNightRole?
---@return RaidNightRoleIcon?
function Parts.role(role)
  if role == "tank" then
    return "tank"
  elseif role == "healer" then
    return "healer"
  end
  return role and "damage" or nil
end

-- The role of a name, as the plan has it, or nil for a name the plan does not know.
---@param ctx RaidNightViewContext
---@param name string
---@return RaidNightRoleIcon?
function Parts.roleOf(ctx, name)
  local number = ctx.plan and ctx.index and Plan.find(ctx.index, name)
  return number and ctx.plan and Parts.role(ctx.plan.players[number].r) or nil
end

---@class RaidNightLineup
---@field boss integer? the next boss, when one is left
---@field playing integer how many players that boss needs
---@field compare { missing: RaidNightPlanPlayer[], sitting: RaidNightPlanPlayer[], unknown: string[] }
---@field wanted RaidNightPlanPlayer[] missing, and still to invite
---@field skipped RaidNightPlanPlayer[] missing, and no longer invited

-- The next boss's line-up against the group: who is missing, and which of them the leader skipped. Outside a group
-- the game lists nobody, but the player is there all the same.
---@param ctx RaidNightViewContext a context with a plan
---@return RaidNightLineup
function Views.lineup(ctx)
  local plan, index = ctx.plan, ctx.index
  ---@cast plan -?
  ---@cast index -?
  local boss = Views.nextBoss(plan, index, ctx.session)
  local members = ctx.members or {}
  if #members == 0 and ctx.me then
    members = { { name = ctx.me, online = true, dead = false, rank = 0, unit = "player" } }
  end
  local compare = Plan.compare(plan, index, boss, members)
  local wanted, skipped = Plan.withoutSkipped(compare.missing, ctx.skipped)
  local playing = boss and #plan.bosses[boss]["in"] or 0
  return { boss = boss, playing = playing, compare = compare, wanted = wanted, skipped = skipped }
end

-- How many of the next boss's players are here, for the bar of a tab's first line. Nothing outside a group, or
-- when no boss is left.
---@param ctx RaidNightViewContext
---@param lineup RaidNightLineup
---@return RaidNightAttendance?
function Parts.attendance(ctx, lineup)
  if not ctx.inGroup or not lineup.boss then
    return nil
  end
  return { here = lineup.playing - #lineup.compare.missing, of = lineup.playing }
end
