-- Views: what each tab of the window shows, as plain rows. Pure: a view gets everything it needs in `ctx` and
-- returns rows; the window draws them. Row kinds:
--   { kind = "heading", text }             a section title
--   { kind = "line", text, right }         a label with a value at the right
--   { kind = "note", text }                quieter text that may wrap over several lines
--   { kind = "action", text, action }      something to click; `action` is data, carried out by the window
--   { kind = "gap" }                       space between sections
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@class UIViewsRows
local Rows = ns.module("UI.Views.Rows")
---@type CoreText
local Text = ns.module("Core.Text")

---@param rows RaidNightRow[]
---@param row RaidNightRow
function Rows.add(rows, row)
  rows[#rows + 1] = row
end

---@param tab RaidNightTab
---@param ctx RaidNightViewContext
---@return RaidNightRow[]
function Views.build(tab, ctx)
  local view = Views[tab] or Views.raid
  if not ctx.testing then
    return (tab == "test" and Views.raid or view)(ctx)
  end
  local rows = view(ctx)
  table.insert(rows, 1, { kind = "heading", text = Views.TEST_BANNER })
  return rows
end

-- All visible text of rows, one row per line: what tests read.
---@param rows RaidNightRow[]
---@return string
function Views.text(rows)
  local lines = {}
  for i = 1, #rows do
    local row = rows[i]
    if row.text then
      lines[#lines + 1] = Text.plain(row.text) .. (row.right and ("  " .. row.right) or "")
    end
  end
  return table.concat(lines, "\n")
end
