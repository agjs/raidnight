-- Views: what each tab of the window shows, as blocks (see Views.types.lua). Pure: a view gets everything it needs
-- in `ctx` and returns blocks; the window draws them. A button's action is data (`{ type = "roll", item = 17064 }`)
-- that the window carries out.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")

-- Whether the Test tab is there: only while a player explores test mode freely.
---@param ctx RaidNightViewContext
---@return boolean
function Views.hasTestTab(ctx)
  return ctx.testing == true and ctx.tour ~= nil and ctx.tour.free
end

-- Whether the leader's tabs are there: for the leader and the assistants of a group, and for a player who is in
-- no group yet and may be about to start one.
---@param ctx RaidNightViewContext
---@return boolean
function Views.leads(ctx)
  return ctx.canLead == true or not ctx.inGroup
end

-- The number on a tab's plaque: who is still missing, and what waits to be handed out.
---@param id RaidNightTab
---@param ctx RaidNightViewContext
---@return integer?
local function countOf(id, ctx)
  if id == "invites" and ctx.plan then
    return #Views.lineup(ctx).compare.missing
  elseif id == "loot" then
    return #(ctx.drops or {})
  end
  return nil
end

-- The tabs this player has right now, in their order.
---@param ctx RaidNightViewContext
---@return RaidNightShownTab[]
function Views.tabs(ctx)
  local leads, hasTest = Views.leads(ctx), Views.hasTestTab(ctx)
  local out = {}
  for i = 1, #Views.TABS do
    local spec = Views.TABS[i]
    if (not spec.leadOnly or leads) and (not spec.testOnly or hasTest) then
      out[#out + 1] = { id = spec.id, label = spec.label, icon = spec.icon, count = countOf(spec.id, ctx) }
    end
  end
  return out
end

---@param tab RaidNightTab|string
---@param ctx RaidNightViewContext
---@return fun(ctx: RaidNightViewContext): RaidNightBlock[]
local function viewFor(tab, ctx)
  local tabs = Views.tabs(ctx)
  for i = 1, #tabs do
    if tabs[i].id == tab then
      return tab == "raid" and Views.raidPages or Views[tab]
    end
  end
  return Views.raidPages
end

---@param out RaidNightButton[]
---@param blocks RaidNightBlock[]
local function collect(out, blocks)
  for i = 1, #blocks do
    local block = blocks[i]
    out[#out + 1] = block.button
    for j = 1, #(block.buttons or {}) do
      out[#out + 1] = block.buttons[j]
    end
    collect(out, block.rows or {})
  end
end

-- Every button of some blocks, in the order a player meets them: a panel's own, then those of its rows.
---@param blocks RaidNightBlock[]
---@return RaidNightButton[]
function Views.buttons(blocks)
  local out = {}
  collect(out, blocks)
  return out
end

-- The blocks of a tab. The button the tour asks for is marked.
---@param tab RaidNightTab|string
---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.build(tab, ctx)
  local blocks = viewFor(tab, ctx)(ctx)
  local target = ctx.tour and ctx.tour.target
  local buttons = target and Views.buttons(blocks) or {}
  for i = 1, #buttons do
    local action = buttons[i].action
    buttons[i].marked = action ~= nil and action.type == target
  end
  return blocks
end

---@param lines string[]
---@param left string?
---@param right string?
local function addLine(lines, left, right)
  if left and right then
    lines[#lines + 1] = left .. "  " .. right
  elseif left or right then
    lines[#lines + 1] = left or right
  end
end

---@param seat RaidNightSeat
---@return string
local function seatText(seat)
  return seat.name .. (seat.you and " (you)" or "") .. (seat.from and (" (from " .. seat.from .. ")") or "")
end

---@type fun(lines: string[], blocks: RaidNightBlock[])
local write

-- The lines of one block. Each kind reads the fields it has.
---@type table<RaidNightBlockKind, fun(lines: string[], block: RaidNightBlock)>
local TEXT = {
  caption = function(lines, block)
    addLine(lines, block.text, block.status and block.status.text)
    if block.bar then
      addLine(lines, block.bar.here .. " of " .. block.bar.of .. " here", (block.bar.of - block.bar.here) .. " missing")
    end
  end,
  stats = function(lines, block)
    for i = 1, #block.items do
      addLine(lines, block.items[i].label, block.items[i].value)
    end
  end,
  line = function(lines, block)
    local words = Parts.text(block.parts) .. (block.pill and ((block.parts and " " or "") .. block.pill.text) or "")
    local right = block.right and (block.right[1] and Parts.text(block.right) or block.right.text)
    addLine(lines, block.label, words .. (right and ("  " .. right) or ""))
  end,
  groups = function(lines, block)
    for i = 1, #block.groups do
      local names = {}
      for seatNumber, seat in ipairs(block.groups[i].seats) do
        names[seatNumber] = seatText(seat)
      end
      addLine(lines, "Group " .. block.groups[i].number, table.concat(names, ", "))
    end
  end,
  item = function(lines, block)
    addLine(lines, block.name)
    addLine(lines, Parts.text(block.win or block.claim))
    addLine(lines, block.extra)
    addLine(lines, block.warn)
  end,
  prose = function(lines, block)
    addLine(lines, block.label or Parts.text(block.parts), block.label and Parts.text(block.parts))
  end,
  rank = function(lines, block)
    local words = { block.place, Parts.text(block.parts) }
    for _, pill in ipairs(block.pills or {}) do
      words[#words + 1] = pill.text
    end
    words[#words + 1] = block.note
    addLine(lines, table.concat(words, " "), block.value)
  end,
}

---@param lines string[]
---@param block RaidNightBlock
local function plainText(lines, block)
  if block.label then
    addLine(lines, block.label, block.text)
    addLine(lines, block.note)
  else
    addLine(lines, block.text, block.note)
  end
end

write = function(lines, blocks)
  for i = 1, #blocks do
    local block = blocks[i]
    local text = TEXT[block.kind] or plainText
    text(lines, block)
    addLine(lines, block.button and block.button.text)
    for j = 1, #(block.buttons or {}) do
      addLine(lines, block.buttons[j].text)
    end
    write(lines, block.rows or {})
    addLine(lines, block.more)
  end
end

-- All visible text of blocks, one thing per line, a label and its value two spaces apart: what tests read. A
-- panel's heading comes first, then its button, then its rows.
---@param blocks RaidNightBlock[]
---@return string
function Views.text(blocks)
  local lines = {}
  write(lines, blocks)
  return table.concat(lines, "\n")
end
