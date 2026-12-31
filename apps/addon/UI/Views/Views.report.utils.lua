-- The Report tab: the night in numbers and the report to copy.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type FeaturesSession
local Session = ns.module("Features.Session")

local add = Parts.add

---@class RaidNightNightSummary
---@field people number
---@field pulls number
---@field kills number
---@field loot number
---@field checks number
---@field deaths number? nil when no fight counted deaths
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
  local deaths, counted = Session.deaths(session)
  return {
    people = #session.order,
    pulls = finished,
    kills = kills,
    loot = #session.loot,
    checks = #session.checks,
    deaths = counted > 0 and deaths or nil,
  }
end

---@param summary RaidNightNightSummary
---@return RaidNightBlock
local function numbers(summary)
  local items = {
    { label = "Players seen", value = tostring(summary.people) },
    { label = "Boss fights", value = tostring(summary.pulls) },
    { label = "Kills", value = tostring(summary.kills) },
    { label = "Handed out", value = tostring(summary.loot) },
    { label = "Ready checks", value = tostring(summary.checks) },
  }
  -- deaths only when the game let them be counted: no number is better than a wrong one
  if summary.deaths then
    table.insert(items, 4, { label = "Deaths", value = tostring(summary.deaths) })
  end
  return { kind = "stats", items = items }
end

-- Nothing of tonight yet. The record of an earlier night can still be copied, in case it never reached the site.
---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
local function nothingYet(ctx)
  local text = "Nothing recorded yet. It starts by itself at the first boss pull."
  local blocks = { { kind = "empty", text = text, buttons = {} } }
  if ctx.earlier and Session.hasContent(ctx.earlier) then
    add(blocks, {
      kind = "action",
      text = "The raid night before this one.",
      buttons = { { text = "Copy its report", action = { type = "export" } } },
    })
  end
  return blocks
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.report(ctx)
  local session = ctx.session
  if not session or not Session.hasContent(session) then
    return nothingYet(ctx)
  end
  local blocks = {}
  add(blocks, {
    kind = "caption",
    text = ctx.recording and "Recording this raid night" or "The last raid night",
    status = ctx.recording and { text = "Recording", tone = "green" } or nil,
  })
  add(blocks, numbers(Views.summary(session)))
  add(blocks, { kind = "gap" })
  add(blocks, {
    kind = "action",
    text = ctx.testing and "A test record: do not paste it on the site." or "Paste it on the raid's page.",
    buttons = { { text = "Copy the report", action = { type = "export" }, style = "primary" } },
  })
  if ctx.recording then
    add(blocks, {
      kind = "action",
      text = "The next boss pull then starts a new record.",
      buttons = { { text = "Finish this raid night", action = { type = "finish" }, style = "danger" } },
    })
  end
  return blocks
end
