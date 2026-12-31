-- The first lines of the Loot tab: which boss's loot this is and how much of it waits, how the loot stands for
-- this player, and the master looter's one button that hands a whole loot out by itself. Pure.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type CoreText
local Text = ns.module("Core.Text")

local add, say = Parts.add, Parts.say

-- The boss that died last tonight, whose loot this most likely is.
---@param session RaidNightSession?
---@return string?
local function lastKill(session)
  for i = #(session and session.pulls or {}), 1, -1 do
    ---@cast session -?
    if session.pulls[i].kill then
      return session.pulls[i].name
    end
  end
  return nil
end

-- How the loot stands for this player, in a few words at the right. A light goes with it while loot can move.
---@param ctx RaidNightViewContext
---@return RaidNightPart?
local function status(ctx)
  if ctx.handOut == "running" then
    return say("Handing out \194\183 close the loot to stop", "green")
  elseif ctx.handOut == "always" and ctx.canGive then
    return say("Automatic hand-out is on", "green")
  elseif ctx.canGive then
    return say("You are master looter \194\183 loot is open", "green")
  elseif ctx.roll and ctx.roll.following then
    return say(Text.firstWord(ctx.roll.following) .. " is handing out the loot", "green")
  elseif ctx.canLead then
    return say("Loot is closed")
  end
  return nil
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

---@param blocks RaidNightBlock[]
---@param ctx RaidNightViewContext
function Views.lootHead(blocks, ctx)
  local boss = lastKill(ctx.session)
  local count = #ctx.drops + #(ctx.lesser or {})
  local what = count .. (ctx.canLead and " to hand out" or " dropped")
  add(blocks, { kind = "caption", text = (boss and (boss .. " \194\183 ") or "") .. what, status = status(ctx) })
  -- not while a roll is going: the card then has the buttons that matter
  if ctx.handOut == "offer" and not ctx.roll and hasSomethingToHandOut(ctx) then
    add(blocks, {
      kind = "line",
      parts = { say("Roll for and give every item by itself.", "muted") },
      button = { text = "Hand out this loot", action = { type = "handOut" }, style = "commit" },
    })
    add(blocks, { kind = "gap" })
  end
end
