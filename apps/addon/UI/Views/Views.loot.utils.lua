-- The Loot tab: each drop with who it is for and how its roll stands, then what was handed out tonight.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type CoreText
local Text = ns.module("Core.Text")

local add, say = Parts.add, Parts.say

-- How many awards the quiet list shows: the newest ones.
---@type integer
local AWARDS_SHOWN = 6

-- Players by their first names, in the colour of their class: an item's line has no room for more.
---@param ctx RaidNightViewContext
---@param names string[]
---@return RaidNightPart[]
local function firstNames(ctx, names)
  return Parts.people(Parts.short(Parts.allNamed(ctx, names)))
end

-- The players who reserved an item, each once: one who reserved it twice has "x2" after the name.
---@param ctx RaidNightViewContext
---@param names string[]
---@return RaidNightPart[]
local function reservers(ctx, names)
  local different, times = Text.tally(names)
  local people = Parts.short(Parts.allNamed(ctx, different))
  for i = 1, #people do
    local count = times[different[i]]
    people[i].name = people[i].name .. (count > 1 and (" x" .. count) or "")
  end
  return Parts.people(people)
end

-- Who the item is for, as the plan says.
---@param ctx RaidNightViewContext
---@param info RaidNightDeskInfo
---@return RaidNightPart[]
local function claim(ctx, info)
  if info.heldFor then
    return Parts.join({ say("Held for ", "muted") }, firstNames(ctx, { info.heldFor }))
  elseif info.price then
    return { say("For sale at " .. info.price .. " gold", "muted") }
  elseif #info.reserved > 0 then
    return Parts.join({ say("Reserved by ", "muted") }, reservers(ctx, info.reserved))
  end
  return { say("Anyone may roll", "muted") }
end

---@param tier RaidNightRollTier?
---@return string
local function offSpec(tier)
  return tier == "off" and " (off spec)" or ""
end

-- The rolls as they stand, the leading one first: main spec before off spec, and in each the highest first.
-- "Rolling: Vexa 71, Quill 40 (off spec)", and past the third "and 2 more".
---@param rolls RaidNightRollRow[]
---@return RaidNightPart[]
local function rolling(rolls)
  if #rolls == 0 then
    return { say("Waiting for rolls", "brass") }
  end
  local sorted = {}
  for i = 1, #rolls do
    sorted[i] = rolls[i]
  end
  table.sort(sorted, function(left, right)
    if (left[3] == "off") ~= (right[3] == "off") then
      return right[3] == "off"
    end
    return left[2] > right[2]
  end)
  local shown = {}
  for i = 1, math.min(#sorted, Views.MAX_NAMES) do
    shown[i] = Text.firstWord(sorted[i][1]) .. " " .. sorted[i][2] .. offSpec(sorted[i][3])
  end
  local more = #sorted - #shown
  local text = "Rolling: " .. table.concat(shown, ", ") .. (more > 0 and (" and " .. more .. " more") or "")
  return { say(text, "brass") }
end

---@param ctx RaidNightViewContext
---@param result RaidNightDeskResult
---@return RaidNightPart[]
local function outcome(ctx, result)
  local high = result.high .. offSpec(result.tier)
  if #result.winners == 1 then
    return Parts.join(firstNames(ctx, result.winners), { say(" won with " .. high, "ivory") })
  elseif #result.winners == 0 then
    return { say("Nobody rolled", "ivory") }
  end
  return Parts.join({ say("Tied on " .. high .. ": ", "ivory") }, firstNames(ctx, result.winners))
end

-- The leader's button for the item's roll: end the one going on, or start one. Nothing for an item that is held
-- or for sale, which is never rolled for.
---@param ctx RaidNightViewContext
---@param drop RaidNightDrop
---@param info RaidNightDeskInfo
---@param going RaidNightRoll? the roll for this item, when it is the one going on
---@return RaidNightButton?
local function rollButton(ctx, drop, info, going)
  if not ctx.canLead then
    return nil
  elseif going then
    return { text = "End the roll", action = { type = "finishRoll" } }
  elseif info.heldFor or info.price then
    return nil
  end
  -- one roll at a time: while another item is rolled for, the button is there but switched off
  local text = ctx.results[drop.id] and "Roll again" or "Start the roll"
  return { text = text, action = { type = "roll", item = drop.id }, disabled = ctx.roll ~= nil }
end

---@param ctx RaidNightViewContext
---@param drop RaidNightDrop
---@param info RaidNightDeskInfo
---@param going RaidNightRoll? the roll for this item, when it is the one going on
---@return RaidNightButton[]
local function dropButtons(ctx, drop, info, going)
  local buttons = { rollButton(ctx, drop, info, going) }
  local receiver = ctx.receiver(drop.id)
  if receiver and ctx.canGive and not going then
    local text = "Give to " .. Text.firstWord(receiver)
    buttons[#buttons + 1] = { text = text, action = { type = "give", item = drop.id }, style = "commit" }
  end
  return buttons
end

---@param ctx RaidNightViewContext
---@param drop RaidNightDrop
---@return RaidNightBlock
local function dropBlock(ctx, drop)
  local going = ctx.roll and ctx.roll.i == drop.id and ctx.roll or nil
  local info = ctx.info(drop.id)
  local result = ctx.results[drop.id]
  local state
  if going then
    state = rolling(going.rolls)
  elseif result then
    state = outcome(ctx, result)
  end
  -- once one player has won, who reserved the item no longer matters
  local settled = not going and result ~= nil and #result.winners == 1
  return {
    kind = "item",
    id = drop.id,
    link = drop.link,
    name = drop.name,
    claim = settled and {} or claim(ctx, info),
    state = state,
    buttons = dropButtons(ctx, drop, info, going),
  }
end

-- Whether any of the drops can go out by itself: an item the raid sells never does.
---@param ctx RaidNightViewContext
---@return boolean
local function hasSomethingToHandOut(ctx)
  for i = 1, #ctx.drops do
    if not ctx.info(ctx.drops[i].id).price then
      return true
    end
  end
  return false
end

-- The heading of the open loot: the master looter's one action for it, or how the hand-out is going.
---@param state "offer"|"running"|"always"|nil
---@param canOffer boolean
---@return RaidNightBlock
local function heading(state, canOffer)
  local block = { kind = "section", text = "Dropped" }
  if state == "offer" and canOffer then
    block.button = { text = "Hand out this loot", action = { type = "handOut" }, style = "commit" }
  elseif state == "running" then
    block.note = "Handing out. Close the loot to stop."
  elseif state == "always" then
    block.note = "Automatic hand-out is on. /rn auto stops it."
  end
  return block
end

-- The newest awards, newest first; the heading counts them all.
---@param blocks RaidNightBlock[]
---@param session RaidNightSession?
local function handedOut(blocks, session)
  if not session or #session.loot == 0 then
    return
  end
  if #blocks > 0 then
    add(blocks, { kind = "gap" })
  end
  add(blocks, { kind = "section", text = "Handed out tonight", note = Text.plural(#session.loot, "item") })
  for i = #session.loot, math.max(1, #session.loot - AWARDS_SHOWN + 1), -1 do
    local record = session.loot[i]
    local person = session.people[record.to]
    local right = person and { text = person.name, class = person.class } or nil
    add(blocks, { kind = "line", parts = { say(record.name, "muted") }, right = right })
  end
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.loot(ctx)
  local blocks = {}
  if #ctx.drops > 0 then
    add(blocks, heading(ctx.handOut, hasSomethingToHandOut(ctx)))
    for i = 1, #ctx.drops do
      add(blocks, dropBlock(ctx, ctx.drops[i]))
    end
  end
  handedOut(blocks, ctx.session)
  if #blocks == 0 then
    add(blocks, { kind = "empty", text = "Nothing has dropped yet. Open a boss's loot to see it here.", buttons = {} })
  end
  return blocks
end
