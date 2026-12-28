-- The guide of test mode: the strip that says where the tour stands and what to press, and the line under the
-- window's title. Pure.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")

---@type string
local FROM_PLAN = "A pretend raid from your loaded plan. Try any step on the Test tab."

---@param text string
---@param move RaidNightTourMove
---@param style RaidNightButtonStyle
---@return RaidNightButton
local function tourButton(text, move, style)
  return { text = text, action = { type = "tour", move = move }, style = style }
end

-- While the player explores: what the last step did, and the way back into the tour.
---@param guide RaidNightGuide
---@param test RaidNightTestStatus?
local function exploring(guide, test)
  if test and test.last then
    guide.text = test.last
  elseif test and not test.sample then
    guide.text = FROM_PLAN
  end
  guide.links = {
    tourButton("Restart the tour", "restart", "ghost"),
    tourButton("Leave test mode", "leave", "ghost"),
  }
end

-- On a step of the tour: where it stands, and its one filled button when it has one.
---@param guide RaidNightGuide
---@param tour RaidNightTourGuide
local function touring(guide, tour)
  guide.tag = "Test: step " .. tour.step .. " of " .. tour.of
  guide.links[1] = tourButton("Explore freely", "explore", "ghost")
  if tour.final then
    guide.primary = tourButton("Leave test mode", "leave", "primary")
    return
  end
  guide.links[2] = tourButton("Leave test mode", "leave", "ghost")
  if tour.next then
    guide.primary = tourButton(tour.next, "next", "primary")
  end
end

-- The strip shown on every tab while test mode is on, or nil outside it.
---@param ctx RaidNightViewContext
---@return RaidNightGuide?
function Views.guide(ctx)
  local tour = ctx.tour
  if not ctx.testing or not tour then
    return nil
  end
  ---@type RaidNightGuide
  local guide = { tag = "Test mode", note = "Nothing reaches the game.", text = tour.text, links = {} }
  if tour.free then
    exploring(guide, ctx.test)
  else
    touring(guide, tour)
  end
  return guide
end

-- The line beside the window's title: the plan and the next boss, or that there is no plan.
---@param ctx RaidNightViewContext
---@return string
function Views.status(ctx)
  local plan = ctx.plan
  if not plan or not ctx.index then
    return "No plan"
  end
  if #plan.bosses == 0 then
    return plan.raid.name
  end
  local number = Views.nextBoss(plan, ctx.index, ctx.session)
  return plan.raid.name .. " \194\183 " .. (number and plan.bosses[number].n or "all bosses down")
end

-- All text of the guide, one thing per line: what tests read.
---@param guide RaidNightGuide?
---@return string
function Views.guideText(guide)
  if not guide then
    return ""
  end
  local lines = { guide.tag, guide.note, guide.text }
  for i = 1, #guide.links do
    lines[#lines + 1] = guide.links[i].text
  end
  lines[#lines + 1] = guide.primary and guide.primary.text
  return table.concat(lines, "\n")
end
