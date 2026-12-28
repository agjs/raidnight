-- The Loot tab: each drop with who reserved it and how its roll stands, then what was handed out tonight.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsRows
local Rows = ns.module("UI.Views.Rows")
---@type CoreText
local Text = ns.module("Core.Text")

local add = Rows.add

---@param rolls RaidNightRollRow[]
---@return string
local function rollLine(rolls)
  local parts = {}
  for i = 1, #rolls do
    parts[i] = rolls[i][1] .. " " .. rolls[i][2]
  end
  return table.concat(parts, ", ")
end

---@param info RaidNightDeskInfo
---@return string
local function claimText(info)
  if info.heldFor then
    return "Held for " .. info.heldFor .. ". No roll."
  elseif info.price then
    return "For sale at " .. info.price .. " gold. No roll."
  elseif #info.reserved > 0 then
    return "Reserved by " .. Text.list(info.reserved) .. "."
  end
  return "No reserves: anyone may roll."
end

---@param result RaidNightDeskResult
---@return string
local function resultText(result)
  if #result.winners == 1 then
    return result.winners[1] .. " won with " .. result.high .. "."
  elseif #result.winners == 0 then
    return "Nobody rolled."
  end
  return Text.list(result.winners) .. " are still tied on " .. result.high .. "."
end

---@param rows RaidNightRow[]
---@param ctx RaidNightViewContext
---@param rolling RaidNightRoll?
---@param result RaidNightDeskResult?
local function rollState(rows, ctx, rolling, result)
  if rolling then
    add(rows, {
      kind = "note",
      text = #rolling.rolls > 0 and ("Rolling: " .. rollLine(rolling.rolls)) or "Rolling: waiting for rolls.",
    })
    if ctx.canLead then
      add(rows, { kind = "action", text = "End the roll now", action = { type = "finishRoll" } })
    end
  elseif result then
    add(rows, { kind = "note", text = resultText(result) })
  end
end

---@param rows RaidNightRow[]
---@param ctx RaidNightViewContext
---@param drop RaidNightDrop
---@param info RaidNightDeskInfo
---@param rolling RaidNightRoll?
local function dropActions(rows, ctx, drop, info, rolling)
  if ctx.canLead and not info.heldFor and not info.price and not ctx.roll then
    add(rows, {
      kind = "action",
      text = ctx.results[drop.id] and "Roll again" or "Start the roll",
      action = { type = "roll", item = drop.id },
    })
  end
  local receiver = ctx.receiver(drop.id)
  if receiver and ctx.canGive and not rolling then
    add(rows, { kind = "action", text = "Give it to " .. receiver, action = { type = "give", item = drop.id } })
  end
end

---@param rows RaidNightRow[]
---@param ctx RaidNightViewContext
---@param drop RaidNightDrop
local function dropRows(rows, ctx, drop)
  local rolling = ctx.roll and ctx.roll.i == drop.id and ctx.roll or nil
  local info = ctx.info(drop.id)
  add(rows, { kind = "line", text = drop.link })
  add(rows, { kind = "note", text = claimText(info) })
  rollState(rows, ctx, rolling, ctx.results[drop.id])
  dropActions(rows, ctx, drop, info, rolling)
end

-- The last twelve awards, newest first.
---@param rows RaidNightRow[]
---@param session RaidNightSession?
local function handedOut(rows, session)
  if not session or #session.loot == 0 then
    return
  end
  add(rows, { kind = "gap" })
  add(rows, { kind = "heading", text = "Handed out tonight" })
  for i = #session.loot, math.max(1, #session.loot - 11), -1 do
    local record = session.loot[i]
    local person = session.people[record.to]
    add(rows, { kind = "line", text = record.name, right = person and person.name or "" })
  end
end

-- The master looter's one action for the open loot, or the note that says it is being handed out.
---@param rows RaidNightRow[]
---@param state "offer"|"running"|"always"|nil
local function handOut(rows, state)
  if state == "offer" then
    add(rows, { kind = "action", text = "Hand out this loot", action = { type = "handOut" } })
  elseif state == "running" then
    add(rows, { kind = "note", text = "Handing out this loot. Close the loot to stop." })
  elseif state == "always" then
    add(rows, { kind = "note", text = "Automatic hand-out is always on. /rn auto stops it." })
  end
  if state then
    add(rows, { kind = "gap" })
  end
end

---@param ctx RaidNightViewContext
---@return RaidNightRow[]
function Views.loot(ctx)
  local rows = {}
  if #ctx.drops == 0 then
    add(rows, { kind = "heading", text = "Nothing has dropped yet" })
    add(rows, { kind = "note", text = "Open a boss's loot and its items show here, with who reserved them." })
  end
  handOut(rows, ctx.handOut)
  for i = 1, #ctx.drops do
    if i > 1 then
      add(rows, { kind = "gap" })
    end
    dropRows(rows, ctx, ctx.drops[i])
  end
  handedOut(rows, ctx.session)
  return rows
end
