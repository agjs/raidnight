-- A roll as the Loot tab shows it: a line that says how long it runs, the rolls ranked in their tiers with the
-- leader marked, who has not rolled yet, and the rolls that did not count. And a finished roll in words: who won
-- with what, and who came after. Pure.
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
---@type table<string, string> why a roll did not count, after the roller's name
local REFUSED = { again = "rolled again", ["not-allowed"] = "did not reserve it" }

---@param ctx RaidNightViewContext
---@param name string
---@return boolean
local function isMe(ctx, name)
  return ctx.me ~= nil and Text.sameName(name, ctx.me)
end

-- The rows of one tier, the highest roll first.
---@param rolls RaidNightRollRow[]
---@param tier RaidNightRollTier
---@return RaidNightRollRow[]
local function tierRows(rolls, tier)
  local out = {}
  for i = 1, #rolls do
    if (rolls[i][3] or "main") == tier then
      out[#out + 1] = rolls[i]
    end
  end
  table.sort(out, function(left, right)
    return left[2] > right[2]
  end)
  return out
end

-- The plaques and the note behind a roller's name: how many of their rolls are in when they have more than one,
-- that they lead, and that they are the player.
---@param ctx RaidNightViewContext
---@param roll RaidNightRoll
---@param name string
---@param leads boolean
---@return RaidNightPill[] pills
---@return string? note
local function marks(ctx, roll, name, leads)
  local pills, note = {}, nil
  local has, took = Loot.turns(roll, name)
  if has and has > 1 then
    pills[#pills + 1] = { text = "\195\151" .. has }
    note = took .. " of " .. has .. " rolls"
  end
  if leads then
    pills[#pills + 1] = { text = "Leading", look = "gold" }
  end
  if isMe(ctx, name) then
    pills[#pills + 1] = { text = "You", look = "gold" }
  end
  return pills, note
end

-- One roller as a ranked row. `place` is their position, or nil for a roll that does not rank yet.
---@param ctx RaidNightViewContext
---@param roll RaidNightRoll
---@param name string
---@param value integer?
---@param place integer?
---@param leads boolean
---@return RaidNightBlock
local function rankRow(ctx, roll, name, value, place, leads)
  local named = Parts.named(ctx, name)
  local pills, note = marks(ctx, roll, name, leads)
  return {
    kind = "rank",
    place = place and tostring(place) or "\226\128\147",
    tile = named.class or "",
    parts = { { text = Text.firstWord(name), class = named.class } },
    pills = pills,
    note = note,
    value = value and tostring(value) or "...",
    share = value and value / 100 or 0,
    lead = leads or nil,
    mine = isMe(ctx, name) or nil,
  }
end

-- A tier with its rows under a heading. The first row of a tier that decides leads, unless it shares its number.
---@param rows RaidNightBlock[]
---@param ctx RaidNightViewContext
---@param roll RaidNightRoll
---@param heading RaidNightBlock
---@param ranked RaidNightRollRow[]
---@param decides boolean
local function tier(rows, ctx, roll, heading, ranked, decides)
  if #ranked == 0 then
    return
  end
  add(rows, heading)
  for place, row in ipairs(ranked) do
    local leads = decides and place == 1 and (not ranked[2] or ranked[2][2] < row[2])
    local block = rankRow(ctx, roll, row[1], row[2], decides and place or nil, leads)
    block.dim = not decides or nil
    add(rows, block)
  end
end

-- The players of a reserve roll who have not rolled at all yet.
---@param rows RaidNightBlock[]
---@param ctx RaidNightViewContext
---@param roll RaidNightRoll
local function stillToRoll(rows, ctx, roll)
  local waiting = {}
  for _, name in ipairs(roll.allowed or {}) do
    local _, took = Loot.turns(roll, name)
    if took == 0 then
      waiting[#waiting + 1] = rankRow(ctx, roll, name, nil, nil, false)
    end
  end
  if #waiting > 0 then
    add(rows, { kind = "tier", text = "Still to roll" })
    Parts.join(rows, waiting)
  end
end

-- The rolls that did not count, in one red-headed line: at most three are told, the rest are counted.
---@param rows RaidNightBlock[]
---@param roll RaidNightRoll
local function notCounted(rows, roll)
  local told = {}
  for index, refused in ipairs(roll.refused or {}) do
    if index > 3 then
      told[#told + 1] = (#roll.refused - 3) .. " more"
      break
    end
    local why = REFUSED[refused.why] or ("rolled " .. refused.low .. " to " .. refused.high)
    if refused.why == "not-allowed" and not roll.reserved then
      why = "is not in the raid"
    end
    told[#told + 1] = Text.firstWord(refused.name) .. " " .. why
  end
  if #told > 0 then
    local parts = { say("Not counted", "red"), say(DOT .. table.concat(told, DOT), "dim") }
    add(rows, { kind = "line", parts = parts })
  end
end

-- What the line over the roll says after the time that is left.
---@param ctx RaidNightViewContext
---@param roll RaidNightRoll
---@return string
local function standing(ctx, roll)
  if roll.reserved and roll.due then
    return roll.counted .. " of " .. roll.due .. " rolls are in"
  elseif ctx.canLead then
    return "/roll for main spec, /roll 99 for off spec"
  end
  for _, row in ipairs(roll.rolls) do
    if isMe(ctx, row[1]) then
      return "you rolled " .. row[2]
    end
  end
  return "you have not rolled"
end

-- The rows of a roll that is going on, for the card of its item.
---@param ctx RaidNightViewContext
---@param roll RaidNightRoll
---@return RaidNightBlock[]
function Views.rollRows(ctx, roll)
  local rows = {}
  local total = ctx.rollSeconds or Loot.ROLL_SECONDS
  local left = math.max(0, math.ceil((roll.ends or 0) - (ctx.now or 0)))
  local text = "Rolling" .. DOT .. left .. " s left" .. DOT .. standing(ctx, roll)
  add(rows, { kind = "timer", text = text, share = math.min(1, left / total) })
  local main, off = tierRows(roll.rolls, "main"), tierRows(roll.rolls, "off")
  if roll.reserved then
    local tied = (roll.rerolls or 0) > 0
    tier(rows, ctx, roll, { kind = "tier", text = tied and "Tied" or "Reserved it" }, main, true)
    stillToRoll(rows, ctx, roll)
  else
    tier(rows, ctx, roll, { kind = "tier", text = "Main spec" }, main, true)
    local note = "counts only when nobody rolls main spec"
    tier(rows, ctx, roll, { kind = "tier", text = "Off spec", note = note }, off, #main == 0)
  end
  notCounted(rows, roll)
  return rows
end

-- How a finished roll was won, in two words: the tier, or that only the reservers rolled.
---@param result RaidNightDeskResult
---@return string
function Views.wonHow(result)
  if result.how == "reserve" then
    return "reserve roll"
  end
  return result.tier == "off" and "off spec" or "main spec"
end

---@param rolls RaidNightRollRow[]
---@param skip string? the winner, who is not told again
---@return string[]
local function told(rolls, skip)
  local out = {}
  for _, row in ipairs(rolls) do
    if not (skip and Text.sameName(row[1], skip)) and #out < 3 then
      out[#out + 1] = Text.firstWord(row[1]) .. " " .. row[2]
    end
  end
  return out
end

-- Who came after the winner: "Then Hilde 71, Sella 38 · off spec: Maren 97", or nil when nobody else rolled.
---@param result RaidNightDeskResult
---@return string?
function Views.runnersUp(result)
  local winner = result.winners[1]
  local rolls = result.rolls or {}
  local main, off = told(tierRows(rolls, "main"), winner), told(tierRows(rolls, "off"), winner)
  local out = {}
  if #main > 0 then
    out[#out + 1] = "Then " .. table.concat(main, ", ")
  end
  if #off > 0 and result.tier ~= "off" then
    out[#out + 1] = "off spec: " .. table.concat(off, ", ")
  elseif #off > 0 then
    out[#out + 1] = "Then " .. table.concat(off, ", ")
  end
  return #out > 0 and table.concat(out, DOT) or nil
end
