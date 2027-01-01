-- The Loot tab, for everyone. Only the item that is being dealt with is a card: the one a roll is going for, else
-- the first that still needs something done. Everything else is a plain line in a list: "Up next" for what is
-- not decided yet, "Waiting" for what is decided and not handed out. A leader gets the buttons; a player without
-- lead sees the same roll, and the buttons to roll themselves.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesLoot
local Loot = ns.module("Features.Loot")

local add, say = Parts.add, Parts.say

---@type string a middle dot with a space at each side
local DOT = " \194\183 "

---@param ctx RaidNightViewContext
---@param name string?
---@return boolean
local function isMe(ctx, name)
  return ctx.me ~= nil and name ~= nil and Text.sameName(name, ctx.me)
end

-- A player by their first name in the colour of their class, or "you" for the player.
---@param ctx RaidNightViewContext
---@param name string
---@return RaidNightPart
local function who(ctx, name)
  if isMe(ctx, name) then
    return say("you", "bright")
  end
  return { text = Text.firstWord(name), class = Parts.named(ctx, name).class }
end

-- The players who reserved an item, each once: "Corvin ×2, Odo and Hilde".
---@param ctx RaidNightViewContext
---@param names string[]
---@return RaidNightPart[]
local function reservers(ctx, names)
  local different, times = Text.tally(names)
  local people = Parts.short(Parts.allNamed(ctx, different))
  for i = 1, #people do
    local count = times[different[i]]
    people[i].name = people[i].name .. (count > 1 and (" \195\151" .. count) or "")
  end
  return Parts.people(people)
end

-- What the plan says about an item that nobody rolled for yet. `short` is for a line of a list, which has less
-- room than the card.
---@param ctx RaidNightViewContext
---@param info RaidNightDeskInfo
---@param short boolean?
---@return RaidNightPart[]
local function claim(ctx, info, short)
  if info.heldFor then
    return { say("Held for ", "muted"), who(ctx, info.heldFor), say(DOT .. "no roll", "muted") }
  elseif info.price then
    return { say("For sale at " .. info.price .. " gold" .. DOT .. "no roll", "muted") }
  elseif #info.reserved > 0 then
    return Parts.join({ say("Reserved by ", "muted") }, reservers(ctx, info.reserved))
  end
  return { say("Nobody reserved it" .. (short and "" or (DOT .. "anyone may roll")), "muted") }
end

-- How a finished roll stands, as a line: who won with what, who tied, or that nobody rolled.
---@param ctx RaidNightViewContext
---@param result RaidNightDeskResult
---@return RaidNightPart[]
local function outcome(ctx, result)
  local high = result.high .. (result.tier == "off" and " (off spec)" or "")
  if #result.winners == 1 then
    return { who(ctx, result.winners[1]), say(" won with " .. high, "muted") }
  elseif #result.winners == 0 then
    return { say("Nobody rolled", "muted") }
  end
  local parts = Parts.people(Parts.short(Parts.allNamed(ctx, result.winners)))
  return Parts.join(parts, { say(" tied on " .. high, "muted") })
end

-- What to say about a roll of the ones who reserved the item: to one of them that it is theirs to roll, to
-- everyone else how many they are.
---@param ctx RaidNightViewContext
---@param roll RaidNightRoll
---@return string
local function reserveRoll(ctx, roll)
  local has = ctx.me and Loot.turns(roll, ctx.me)
  if has and has > 1 then
    return "You reserved it " .. has .. " times" .. DOT .. "your best roll counts"
  elseif has then
    return "You reserved it" .. DOT .. "roll now"
  end
  local count = #roll.allowed
  local only = count == 1 and "only the one who reserved it" or ("only the " .. count .. " who reserved it")
  return "Reserve roll" .. DOT .. only
end

-- The line under the name of the item a roll is going for: who may roll, said to the player when it is them.
---@param ctx RaidNightViewContext
---@param roll RaidNightRoll
---@return RaidNightPart[]
local function rolling(ctx, roll)
  if not roll.allowed then
    return { say("Nobody reserved it" .. DOT .. "anyone may roll", "muted") }
  elseif (roll.rerolls or 0) > 0 or not roll.reserved then
    return { say("A tie" .. DOT .. "only the tied players roll", "muted") }
  end
  return { say(reserveRoll(ctx, roll), "muted") }
end

-- The buttons a player rolls with themselves: for main and off spec on a roll anyone may join, one button on a
-- roll they are named in, and none when they may not roll or have no roll left.
---@param ctx RaidNightViewContext
---@param roll RaidNightRoll
---@return RaidNightButton[]
local function ownRoll(ctx, roll)
  local has, took = Loot.turns(roll, ctx.me or "")
  if not (ctx.me and has and took and took < has) then
    return {}
  end
  local main = { text = "Roll", action = { type = "rollMine", high = 100 }, style = "primary" }
  if not roll.reserved and not roll.allowed then
    return { main, { text = "Roll off spec", action = { type = "rollMine", high = 99 } } }
  end
  main.text = has > 1 and ("Roll" .. DOT .. (has - took) .. " of " .. has .. " left") or "Roll"
  return { main }
end

-- The leader's buttons for an item, and why it cannot be handed over right now when that is so.
---@param ctx RaidNightViewContext
---@param drop RaidNightDrop
---@param info RaidNightDeskInfo
---@return RaidNightButton[] buttons
---@return string? warn
local function leaderButtons(ctx, drop, info)
  local result = ctx.results[drop.id]
  local receiver = ctx.receiver(drop.id)
  local roll = { type = "roll", item = drop.id }
  local busy = ctx.roll ~= nil
  local buttons, warn = {}, nil
  if receiver then
    warn = ctx.blocked and ctx.blocked(drop.id) or nil
    local text = "Give to " .. Text.firstWord(receiver)
    buttons[1] = { text = text, action = { type = "give", item = drop.id }, style = "commit", disabled = warn ~= nil }
  end
  if result and #result.winners > 1 then
    buttons[#buttons + 1] = { text = "Roll off", action = roll, style = "primary", disabled = busy }
  elseif result then
    buttons[#buttons + 1] = { text = "Roll again", action = roll, disabled = busy }
  elseif not info.heldFor and not info.price then
    buttons[#buttons + 1] = { text = "Start the roll", action = roll, style = "primary", disabled = busy }
  end
  return buttons, warn
end

-- The head of the card once the roll is over: the winner in words, and who came after.
---@param ctx RaidNightViewContext
---@param head RaidNightBlock
---@param result RaidNightDeskResult
local function decided(ctx, head, result)
  if #result.winners ~= 1 then
    head.claim = outcome(ctx, result)
    return
  end
  local winner = Parts.named(ctx, result.winners[1])
  head.tile = winner.class or ""
  head.win = {
    { text = Text.firstWord(winner.name) .. " wins", class = winner.class },
    say("  " .. result.high .. DOT .. Views.wonHow(result), "muted"),
  }
  head.extra = Views.runnersUp(result)
end

-- The card of the item that is being dealt with: its head, and under it the roll while one is going.
---@param ctx RaidNightViewContext
---@param drop RaidNightDrop
---@return RaidNightBlock
local function card(ctx, drop)
  local going = ctx.roll and ctx.roll.i == drop.id and ctx.roll or nil
  local info, result = ctx.info(drop.id), ctx.results[drop.id]
  local head = { kind = "item", id = drop.id, link = drop.link, name = drop.name, claim = claim(ctx, info) }
  local rows = { head }
  if going then
    head.claim = rolling(ctx, going)
    head.buttons = ownRoll(ctx, going)
    if ctx.canLead and not going.following then
      local finish = { text = "End the roll", action = { type = "finishRoll" }, style = "primary" }
      head.buttons = { { text = "Cancel", action = { type = "cancelRoll" } }, finish }
    end
    Parts.join(rows, Views.rollRows(ctx, going))
    return { kind = "panel", lit = true, rows = rows }
  end
  if result then
    decided(ctx, head, result)
  end
  if ctx.canLead then
    head.buttons, head.warn = leaderButtons(ctx, drop, info)
    head.stack = #head.buttons > 1
  end
  return { kind = "panel", lit = true, rows = rows }
end

-- An item that is not the one being dealt with, as a plain line: its name, how it stands, and for a leader the one
-- small button that moves it on.
---@param ctx RaidNightViewContext
---@param drop RaidNightDrop
---@return RaidNightBlock
local function listLine(ctx, drop)
  local info, result = ctx.info(drop.id), ctx.results[drop.id]
  local parts = { say(drop.name, "epic"), say("   ") }
  Parts.join(parts, result and outcome(ctx, result) or claim(ctx, info, true))
  local line = { kind = "line", parts = parts, item = { id = drop.id, name = drop.name } }
  if ctx.canLead then
    line.buttons = leaderButtons(ctx, drop, info)
  elseif isMe(ctx, ctx.receiver(drop.id)) then
    line.pill = { text = "Yours", look = "gold" }
  end
  return line
end

-- The drop that is the card: the one a roll is going for, else the first that is not for sale, else the first.
---@param ctx RaidNightViewContext
---@return RaidNightDrop?
local function currentDrop(ctx)
  local first
  for _, drop in ipairs(ctx.drops) do
    if ctx.roll and ctx.roll.i == drop.id then
      return drop
    end
    first = first or (not ctx.info(drop.id).price and drop or nil)
  end
  return (not ctx.roll and first) or ctx.drops[1]
end

-- Sorts the drops: the one being dealt with, then what is not decided yet, then what waits to be handed out.
---@param ctx RaidNightViewContext
---@return RaidNightDrop? current
---@return RaidNightDrop[] upNext
---@return RaidNightDrop[] waiting
local function sorted(ctx)
  local current = currentDrop(ctx)
  local upNext, waiting = {}, {}
  for _, drop in ipairs(ctx.drops) do
    if drop ~= current then
      local list = ctx.results[drop.id] and waiting or upNext
      list[#list + 1] = drop
    end
  end
  return current, upNext, waiting
end

---@param blocks RaidNightBlock[]
---@param ctx RaidNightViewContext
---@param title string
---@param drops RaidNightDrop[]
local function list(blocks, ctx, title, drops)
  if #drops == 0 then
    return
  end
  local rows = {}
  for _, drop in ipairs(drops) do
    add(rows, listLine(ctx, drop))
  end
  add(blocks, { kind = "panel", text = title .. DOT .. #drops, rows = rows })
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.loot(ctx)
  local blocks = {}
  if #ctx.drops > 0 or #(ctx.lesser or {}) > 0 then
    Views.lootHead(blocks, ctx)
  end
  if Views.lesserPicker(blocks, ctx) then
    return blocks
  end
  if #ctx.drops > 0 then
    local current, upNext, waiting = sorted(ctx)
    ---@cast current -?
    add(blocks, card(ctx, current))
    list(blocks, ctx, "Up next", upNext)
    list(blocks, ctx, "Waiting", waiting)
  end
  Views.lesser(blocks, ctx)
  Views.handedOut(blocks, ctx.session)
  if #blocks == 0 then
    add(blocks, { kind = "empty", text = "Nothing has dropped yet. Open a boss's loot to see it here.", buttons = {} })
  end
  return blocks
end
