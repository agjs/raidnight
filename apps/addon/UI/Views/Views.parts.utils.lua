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
