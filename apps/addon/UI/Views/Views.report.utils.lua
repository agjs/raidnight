-- The Report tab: the night in numbers and the report to copy.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsRows
local Rows = ns.module("UI.Views.Rows")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesSession
local Session = ns.module("Features.Session")

local add = Rows.add

---@class RaidNightNightSummary
---@field people number
---@field pulls number
---@field kills number
---@field loot number
---@field checks number
-- The night in numbers, counted straight from the session: cheap enough to redraw on every change.
---@param session RaidNightSession
---@return RaidNightNightSummary
function Views.summary(session)
  local kills, finished = 0, 0
  for i = 1, #session.pulls do
    local pull = session.pulls[i]
    if pull.d then
      finished = finished + 1
      if pull.kill then
        kills = kills + 1
      end
    end
  end
  return { people = #session.order, pulls = finished, kills = kills, loot = #session.loot, checks = #session.checks }
end

---@return RaidNightRow[]
local function nothingYet()
  local rows = {}
  add(rows, { kind = "heading", text = "Nothing recorded yet" })
  add(
    rows,
    { kind = "note", text = "Recording starts by itself at the first boss pull or ready check in a raid group." }
  )
  return rows
end

---@param rows RaidNightRow[]
---@param summary RaidNightNightSummary
local function numbers(rows, summary)
  add(rows, { kind = "line", text = "Players seen", right = tostring(summary.people) })
  add(
    rows,
    { kind = "line", text = "Boss fights", right = summary.pulls .. " (" .. Text.plural(summary.kills, "kill") .. ")" }
  )
  add(rows, { kind = "line", text = "Items handed out", right = tostring(summary.loot) })
  add(rows, { kind = "line", text = "Ready checks", right = tostring(summary.checks) })
end

---@param ctx RaidNightViewContext
---@return RaidNightRow[]
function Views.report(ctx)
  local session = ctx.session
  if not session or not Session.hasContent(session) then
    return nothingYet()
  end
  local rows = {}
  add(rows, { kind = "heading", text = ctx.recording and "Recording this raid night" or "The last raid night" })
  numbers(rows, Views.summary(session))
  add(rows, { kind = "gap" })
  add(rows, { kind = "action", text = "Copy the report for the site", action = { type = "export" } })
  add(rows, {
    kind = "note",
    text = ctx.testing and "A test record: do not paste it on the site."
      or "Paste it on the raid's page. Attendance and loot fill themselves in.",
  })
  if ctx.recording then
    add(rows, { kind = "gap" })
    add(rows, { kind = "action", text = "Finish this raid night", action = { type = "finish" } })
    add(rows, { kind = "note", text = "The next boss pull then starts a new record." })
  end
  return rows
end
