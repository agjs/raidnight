-- The two pages of the Raid tab, and the second of them: what a fight is about and what each role does in it. The
-- player's own role comes first, then what everyone does, then the other roles. It follows the next boss of the
-- raid until the player picks another one, and needs no plan. The leader and the assistants can share the strategy
-- to the group's chat.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesBosses
local Bosses = ns.module("Features.Bosses")

local add, say = Parts.add, Parts.say

---@type table<RaidNightRole, string>
local YOU = { tank = "You, tank", healer = "You, healer", melee = "You, melee", ranged = "You, ranged" }

-- The boss the raid is at, as far as the addon knows it: the plan's next one, and its first when all are down.
---@param ctx RaidNightViewContext
---@return string? id
local function raidBoss(ctx)
  local plan, index = ctx.plan, ctx.index
  if not plan or not index or #plan.bosses == 0 then
    return nil
  end
  return Bosses.idOf(plan.bosses[Views.nextBoss(plan, index, ctx.session) or 1].n)
end

-- The player's role in the plan.
---@param ctx RaidNightViewContext
---@return RaidNightRole?
local function ownRole(ctx)
  local number = ctx.plan and ctx.index and ctx.me and Plan.find(ctx.index, ctx.me)
  return number and ctx.plan and ctx.plan.players[number].r or nil
end

-- A line of a strategy, with the abilities in it as links.
---@param id string
---@param text string
---@return RaidNightPart[]
local function partsOf(id, text)
  local parts = {}
  for index, stretch in ipairs(Bosses.stretches(id, text)) do
    parts[index] = say(stretch.text, stretch.spell and "spell" or "ivory")
    parts[index].spell = stretch.spell
  end
  return parts
end

-- The lines of one role: its name stands beside the first.
---@param rows RaidNightBlock[]
---@param label string
---@param boss RaidNightBossGuide
---@param role RaidNightRole|"everyone"
local function addRole(rows, label, boss, role)
  for index, text in ipairs(boss[role]) do
    add(rows, { kind = "line", label = index == 1 and label or "", parts = partsOf(boss.id, text) })
  end
end

-- What a player must know first (their own role and everyone), and what the others do.
---@param boss RaidNightBossGuide
---@param own RaidNightRole?
---@return RaidNightBlock[] first
---@return RaidNightBlock[] rest
local function strategy(boss, own)
  local first, rest = {}, {}
  if own then
    addRole(first, YOU[own], boss, own)
  end
  for _, role in ipairs(Bosses.ROLES) do
    if role[1] ~= own then
      addRole(role[1] == "everyone" and first or rest, role[2], boss, role[1])
    end
  end
  return first, rest
end

-- What the fight is about, and where raids fail at it: to read before anyone looks for their own role.
---@param id string
---@return RaidNightBlock
local function story(id)
  local about, fails = Bosses.story(id)
  return {
    kind = "panel",
    text = "What this fight is about",
    rows = {
      { kind = "prose", parts = partsOf(id, about) },
      { kind = "prose", label = "Where raids fail", parts = partsOf(id, fails) },
    },
  }
end

-- Every boss of every raid, as the list to pick from.
---@param current string
---@param at string? the boss the raid is at: the pick is forgotten when the raid moves on
---@return RaidNightChoice[]
local function choices(current, at)
  local out = {}
  for _, raid in ipairs(Bosses.RAIDS) do
    out[#out + 1] = { text = raid.name }
    for _, boss in ipairs(raid.bosses) do
      local action = { type = "boss", boss = boss.id, at = at }
      out[#out + 1] = { text = boss.name, action = action, chosen = boss.id == current }
    end
  end
  return out
end

---@param text string
---@param to string?
---@param at string?
---@return RaidNightButton
local function stepButton(text, to, at)
  return { text = text, action = { type = "boss", boss = to, at = at }, disabled = to == nil }
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.bosses(ctx)
  local at, picked = raidBoss(ctx), ctx.pickedBoss
  local place = Bosses.place(picked and picked.at == at and picked.boss or at)
  local boss = place.boss
  local buttons = {
    stepButton("Previous", Bosses.step(boss.id, -1), at),
    stepButton("Next", Bosses.step(boss.id, 1), at),
  }
  if ctx.inGroup and ctx.canLead then
    buttons[3] = { text = "Share to chat", action = { type = "shareBoss", boss = boss.id }, style = "primary" }
  end
  local first, rest = strategy(boss, ownRole(ctx))
  local where = place.raid.name .. " \194\183 boss " .. place.number .. " of " .. #place.raid.bosses
  return {
    { kind = "caption", text = where },
    { kind = "chooser", text = boss.name, choices = choices(boss.id, at), buttons = buttons },
    story(boss.id),
    { kind = "panel", rows = first },
    { kind = "panel", rows = rest },
  }
end

---@param text string
---@param page RaidNightRaidPage
---@param open RaidNightRaidPage
---@return RaidNightButton
local function pageButton(text, page, open)
  return { text = text, action = { type = "raidPage", page = page }, style = page == open and "on" or "off" }
end

-- The Raid tab: the switch between its two pages, then the one that is open. While the tour of test mode asks for
-- the groups to be sorted, that is the page with the groups.
---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.raidPages(ctx)
  local sorting = ctx.tour and ctx.tour.target == "sort"
  local open = not sorting and ctx.raidPage or "groups"
  local blocks = {
    { kind = "switch", buttons = { pageButton("Groups", "groups", open), pageButton("Boss Guides", "bosses", open) } },
  }
  return Parts.join(blocks, open == "bosses" and Views.bosses(ctx) or Views.raid(ctx))
end
