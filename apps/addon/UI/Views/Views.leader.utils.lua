-- The Leader tab, for a leader or an assistant: the plan in use with its buttons, the switches of the loot desk,
-- and the way into test mode. What used to sit at the foot of the Raid tab is here.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type CoreText
local Text = ns.module("Core.Text")

local add = Parts.add

-- A switch: its name, what its state means, and the two halves with the one in use lit.
---@param ctx RaidNightViewContext
---@param key RaidNightSettingKey
---@param text string
---@param whenOn string
---@param whenOff string
---@return RaidNightBlock
local function switch(ctx, key, text, whenOn, whenOff)
  local on = ctx.settings ~= nil and ctx.settings[key] == true
  ---@param value boolean
  ---@return RaidNightButton
  local function half(value)
    local action = { type = "setting", key = key, value = value }
    return { text = value and "On" or "Off", style = (on == value) and "on" or "off", action = action }
  end
  return { kind = "setting", text = text, note = on and whenOn or whenOff, buttons = { half(true), half(false) } }
end

-- How many reserves the plan holds: a player with two on one item counts twice.
---@param plan RaidNightPlan
---@return integer
local function reserveCount(plan)
  local count = 0
  for i = 1, #plan.reserves do
    count = count + #plan.reserves[i].p + #(plan.reserves[i].x or {})
  end
  return count
end

-- Where the plan came from and what is in it, as one line.
---@param ctx RaidNightPlanContext
---@return string
local function origin(ctx)
  local from = ctx.from == "site" and "Pasted from the site" or ("Sent by " .. tostring(ctx.from))
  local plan = ctx.plan
  local counts = {
    Text.plural(#plan.players, "player"),
    Text.plural(#plan.bosses, "boss", "bosses"),
    Text.plural(reserveCount(plan), "reserve"),
  }
  return from .. (ctx.pastedAt and (" at " .. ctx.pastedAt) or "") .. " \194\183 " .. table.concat(counts, ", ")
end

-- The line about who swaps before the next boss, with the button that tells the raid. Nothing when nobody does.
---@param rows RaidNightBlock[]
---@param ctx RaidNightPlanContext
local function swaps(rows, ctx)
  local bossNumber = Views.nextBoss(ctx.plan, ctx.index, ctx.session)
  local sentence = bossNumber and bossNumber > 1 and Views.changesText(ctx.plan, bossNumber)
  if sentence and bossNumber then
    local tell = { text = "Tell the raid", action = { type = "say", text = sentence }, disabled = not ctx.inGroup }
    local text = "Swaps before " .. ctx.plan.bosses[bossNumber].n
    add(rows, { kind = "setting", text = text, note = (sentence:gsub("^For .-: ", "")), buttons = { tell } })
  end
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock
local function thePlan(ctx)
  if not ctx.plan then
    local paste = { text = "Paste the raid plan", action = { type = "import" }, style = "primary" }
    local note = "Copy it on the raid's page, then paste it here"
    return {
      kind = "panel",
      text = "The plan",
      rows = { { kind = "setting", text = "No raid plan yet", note = note, buttons = { paste } } },
    }
  end
  local planned = ctx --[[@as RaidNightPlanContext]]
  local paste = { text = "Paste a newer plan", action = { type = "import" }, style = "primary" }
  local canSend = ctx.from == "site" and ctx.canLead and ctx.inGroup
  local send = { text = "Send", action = { type = "share" }, disabled = not canSend }
  local rows = {
    { kind = "setting", text = planned.plan.raid.name, note = origin(planned), buttons = { paste } },
    {
      kind = "setting",
      text = "Send the plan to the raid",
      note = "Everyone with the addon gets it, so they see their group and reserves",
      buttons = { send },
    },
  }
  swaps(rows, planned)
  return { kind = "panel", text = "The plan", note = "In use", rows = rows }
end

-- What to do with uncommon and rare items nobody reserved: three ways, the one in use lit.
---@param ctx RaidNightViewContext
---@return RaidNightBlock
local function lesser(ctx)
  local mode = ctx.lesserMode or "ask"
  ---@param value string
  ---@param text string
  ---@return RaidNightButton
  local function way(value, text)
    local action = { type = "setting", key = "lesser", value = value }
    return { text = text, style = (mode == value) and "on" or "off", action = action }
  end
  local notes = {
    ask = "You give each away on the Loot tab",
    me = "Yours as soon as you open the loot",
    roll = "Rolled for like any other item",
  }
  return {
    kind = "setting",
    text = "Blue and green items",
    note = notes[mode],
    buttons = { way("ask", "Ask me"), way("me", "To me"), way("roll", "Roll") },
  }
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock
local function loot(ctx)
  return {
    kind = "panel",
    text = "Loot",
    rows = {
      switch(
        ctx,
        "autoLoot",
        "Hand out by itself",
        "On: every loot you open as master looter is handed out by itself",
        "Off: you start each roll and give each item with a click"
      ),
      switch(
        ctx,
        "rollWarning",
        "Raid warning when a roll starts",
        "Who may roll, in the middle of everyone's screen",
        "Off: a roll starts with a line in raid chat"
      ),
      switch(
        ctx,
        "announce",
        "Say rolls in raid chat",
        "Who may roll, and who won",
        "Off: the addon says nothing to the raid"
      ),
      lesser(ctx),
    },
  }
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock
local function practice(ctx)
  local button = { text = "Start", action = { type = "tour", move = "start" }, disabled = ctx.inGroup }
  local note = "Try every button alone, without a raid"
  if ctx.testing then
    button = { text = "Leave", action = { type = "tour", move = "leave" } }
    note = "You are in it now: nothing reaches the game"
  elseif ctx.inGroup then
    note = "Leave your group first: a test never touches a real raid"
  end
  local row = { kind = "setting", text = "Play a pretend raid night", note = note, buttons = { button } }
  return { kind = "panel", text = "Practice", rows = { row } }
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.leader(ctx)
  return {
    { kind = "caption", text = "Only you and your assistants see this tab" },
    thePlan(ctx),
    loot(ctx),
    practice(ctx),
  }
end
