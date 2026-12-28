-- The Test tab, shown only in test mode: where the pretend raid stands, and the buttons that play the night
-- forward. Everything else is tried on the other tabs, as on a raid night.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsRows
local Rows = ns.module("UI.Views.Rows")

local add = Rows.add

-- The buttons, in the order of a raid night.
---@type { text: string, step: RaidNightTestStep }[]
local STEPS = {
  { text = "The missing players join", step = "join" },
  { text = "A ready check finishes", step = "check" },
  { text = "The raid wipes on the next boss", step = "wipe" },
  { text = "The next boss dies", step = "kill" },
  { text = "The boss's loot drops", step = "drop" },
  { text = "Players roll", step = "rolls" },
  { text = "The next hand-over fails (bags full)", step = "full" },
  { text = "The same loot drops from another corpse", step = "again" },
}

---@param rows RaidNightRow[]
---@param test RaidNightTestStatus
local function standing(rows, test)
  add(rows, {
    kind = "note",
    text = test.sample and "A pretend raid from the sample plan." or "A pretend raid from your loaded plan.",
  })
  add(rows, { kind = "line", text = "Players in the raid", right = tostring(test.here) })
  add(rows, { kind = "line", text = "Players still to join", right = tostring(test.waiting) })
  add(rows, { kind = "line", text = "Items in the loot window", right = tostring(test.loot) })
  if test.last then
    add(rows, { kind = "note", text = test.last })
  end
end

-- What the addon would have done to the game, counted instead.
---@param rows RaidNightRow[]
---@param held RaidNightHeldBack
local function heldBack(rows, held)
  add(rows, { kind = "gap" })
  add(rows, { kind = "heading", text = "Kept from the game" })
  add(rows, { kind = "line", text = "Raid chat lines", right = tostring(held.chat) })
  add(rows, { kind = "line", text = "Messages to the raid's addons", right = tostring(held.addon) })
  add(rows, { kind = "line", text = "Invites", right = tostring(held.invites) })
  add(rows, { kind = "line", text = "Group moves", right = tostring(held.moves) })
  add(rows, { kind = "line", text = "Items handed out", right = tostring(held.given) })
end

---@param ctx RaidNightViewContext
---@return RaidNightRow[]
function Views.test(ctx)
  local rows = {}
  local test = ctx.test
  if not test then
    return rows
  end
  standing(rows, test)
  add(rows, { kind = "gap" })
  for i = 1, #STEPS do
    add(rows, { kind = "action", text = STEPS[i].text, action = { type = "test", step = STEPS[i].step } })
  end
  add(rows, { kind = "note", text = "Sort, roll and hand out on the other tabs, as on a raid night." })
  heldBack(rows, test.held)
  add(rows, { kind = "gap" })
  add(rows, { kind = "action", text = "Reset the test", action = { type = "test", step = "reset" } })
  add(rows, { kind = "action", text = "Leave test mode", action = { type = "test", step = "leave" } })
  return rows
end
