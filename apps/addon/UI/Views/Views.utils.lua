-- Views: what each tab of the window shows, as blocks (see Views.types.lua). Pure: a view gets everything it needs
-- in `ctx` and returns blocks; the window draws them. A button's action is data (`{ type = "roll", item = 17064 }`)
-- that the window carries out.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type CoreText
local Text = ns.module("Core.Text")

-- Whether the Test tab is there: only while a player explores test mode freely.
---@param ctx RaidNightViewContext
---@return boolean
function Views.hasTestTab(ctx)
  return ctx.testing == true and ctx.tour ~= nil and ctx.tour.free
end

---@param tab RaidNightTab|string
---@param ctx RaidNightViewContext
---@return fun(ctx: RaidNightViewContext): RaidNightBlock[]
local function viewFor(tab, ctx)
  for i = 1, #Views.TABS do
    local spec = Views.TABS[i]
    if spec.id == tab and (not spec.testOnly or Views.hasTestTab(ctx)) then
      return Views[spec.id]
    end
  end
  return Views.raid
end

-- Every button of some blocks, in the order a player meets them.
---@param blocks RaidNightBlock[]
---@return RaidNightButton[]
function Views.buttons(blocks)
  local out = {}
  for i = 1, #blocks do
    local block = blocks[i]
    out[#out + 1] = block.button
    for j = 1, #(block.buttons or {}) do
      out[#out + 1] = block.buttons[j]
    end
  end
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
  return seat.name .. (seat.from and (" (from " .. seat.from .. ")") or "")
end

-- The lines of one block. Each kind reads the fields it has.
---@type table<RaidNightBlockKind, fun(lines: string[], block: RaidNightBlock)>
local TEXT = {
  stats = function(lines, block)
    for i = 1, #block.items do
      addLine(lines, block.items[i].label, block.items[i].value)
    end
  end,
  line = function(lines, block)
    local right = block.right and block.right.text
    addLine(lines, block.label, Parts.text(block.parts) .. (right and ("  " .. right) or ""))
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
    addLine(lines, Text.plain(block.link))
    addLine(lines, Parts.text(block.claim))
    addLine(lines, block.state and Parts.text(block.state))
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

-- All visible text of blocks, one thing per line, a label and its value two spaces apart: what tests read.
---@param blocks RaidNightBlock[]
---@return string
function Views.text(blocks)
  local lines = {}
  for i = 1, #blocks do
    local block = blocks[i]
    local write = TEXT[block.kind] or plainText
    write(lines, block)
    addLine(lines, block.button and block.button.text)
    for j = 1, #(block.buttons or {}) do
      addLine(lines, block.buttons[j].text)
    end
  end
  return table.concat(lines, "\n")
end
