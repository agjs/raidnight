-- The uncommon and rare items of the open loot that nobody reserved, for the master looter: each with a button
-- that keeps it and one that opens the list of raid members to give it to, and one button that keeps them all.
-- While the leader picks a member, that list is all the tab shows.
-- Nothing here is rolled for. Pure.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")

local add, say = Parts.add, Parts.say

---@type table<integer, { tone: RaidNightTone, word: string }>
local QUALITY = { [2] = { tone = "uncommon", word = "uncommon" }, [3] = { tone = "rare", word = "rare" } }

---@param drop RaidNightLesserDrop
---@return RaidNightPart
local function nameOf(drop)
  return say(drop.name, (QUALITY[drop.quality] or QUALITY[3]).tone)
end

-- How far the list of members is paged: never past its last full page.
---@param ctx RaidNightViewContext
---@param count integer
---@return integer
local function firstShown(ctx, count)
  local paged = ctx.paged and ctx.paged.members or 0
  return math.max(0, math.min(paged, count - Views.MEMBER_ROWS))
end

-- What the foot of a paged list says: how many lines are below, or at its end how many are above.
---@param above integer
---@param below integer
---@return string?
local function moreText(above, below)
  if below > 0 then
    return below .. " more below"
  end
  return above > 0 and (above .. " more above") or nil
end

-- The raid's members as lines with a button that gives them the item: the list the leader picks from. It is paged
-- with the mouse wheel like the list of who is missing.
---@param ctx RaidNightViewContext
---@param drop RaidNightLesserDrop
---@return RaidNightBlock
local function picker(ctx, drop)
  local members = ctx.members or {}
  local first = firstShown(ctx, #members)
  local rows = {}
  for i = first + 1, math.min(#members, first + Views.MEMBER_ROWS) do
    local member = members[i]
    local give = { text = "Give", action = { type = "giveTo", item = drop.id, name = member.name } }
    add(rows, {
      kind = "line",
      tile = member.class or "",
      parts = { { text = member.name, class = member.class } },
      role = Parts.roleOf(ctx, member.name),
      buttons = { give },
    })
  end
  return {
    kind = "panel",
    text = "Give " .. drop.name .. " to",
    button = { text = "Cancel", action = { type = "pick" } },
    rows = rows,
    more = moreText(first, #members - first - #rows),
    wheel = #members > Views.MEMBER_ROWS and "members" or nil,
  }
end

---@param drop RaidNightLesserDrop
---@return RaidNightBlock
local function line(drop)
  local word = (QUALITY[drop.quality] or QUALITY[3]).word
  return {
    kind = "line",
    parts = { nameOf(drop), say("   " .. word, "dim") },
    item = { id = drop.id, name = drop.name },
    buttons = {
      { text = "Give to\226\128\166", action = { type = "pick", item = drop.id } },
      { text = "Give to me", action = { type = "giveTo", item = drop.id }, style = "primary" },
    },
  }
end

-- The list of raid members while the leader picks one for a lesser item. Returns whether it was added: the Loot
-- tab then shows nothing else under its first line, so the list is not scrolled to.
---@param blocks RaidNightBlock[]
---@param ctx RaidNightViewContext
---@return boolean
function Views.lesserPicker(blocks, ctx)
  for _, drop in ipairs(ctx.lesser or {}) do
    if drop.id == ctx.picking then
      add(blocks, picker(ctx, drop))
      return true
    end
  end
  return false
end

-- The panel of the lesser items. Nothing when the open loot holds no such item.
---@param blocks RaidNightBlock[]
---@param ctx RaidNightViewContext
function Views.lesser(blocks, ctx)
  local drops = ctx.lesser or {}
  if #drops == 0 then
    return
  end
  local rows = {}
  for _, drop in ipairs(drops) do
    add(rows, line(drop))
  end
  local all = { text = "Give all " .. #drops .. " to me", action = { type = "giveAllToMe" }, style = "primary" }
  add(blocks, { kind = "panel", text = "Blue and green \194\183 " .. #drops, button = all, rows = rows })
end
