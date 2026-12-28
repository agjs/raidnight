-- The Test tab, shown while a player explores test mode freely: every step of a raid night as a button that says
-- what it simulates, and what the addon kept from the game. Everything else is tried on the other tabs.
local _, ns = ...
---@class UIViews
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type CoreText
local Text = ns.module("Core.Text")

local add = Parts.add

---@class RaidNightTestOption
---@field step RaidNightTestStep
---@field button string
---@field text string what the step simulates

-- The steps, grouped by what they are about, in the order of a raid night.
---@type { title: string, options: RaidNightTestOption[] }[]
local GROUPS = {
  {
    title = "The raid",
    options = {
      { step = "join", button = "Players join", text = "The missing players join the raid." },
      { step = "check", button = "Ready check", text = "A ready check finishes: flask and food are noted." },
    },
  },
  {
    title = "The next boss",
    options = {
      { step = "wipe", button = "Wipe", text = "The raid wipes on the next boss." },
      { step = "kill", button = "Boss dies", text = "The next boss dies, and the plan moves on." },
    },
  },
  {
    title = "Loot",
    options = {
      { step = "drop", button = "Loot drops", text = "The dead boss's loot window opens." },
      { step = "rolls", button = "Players roll", text = "The raid rolls for the item being rolled for." },
      { step = "full", button = "Bags full", text = "The next hand-over fails, as with full bags." },
      { step = "again", button = "Second corpse", text = "The same loot drops from another corpse." },
    },
  },
}

---@param test RaidNightTestStatus
---@return string[] one note for each group of steps
local function notes(test)
  return {
    test.here .. " here, " .. test.waiting .. " to join",
    "",
    Text.plural(test.loot, "item") .. " in the loot window",
  }
end

-- What the addon would have done to the game, counted instead.
---@param held RaidNightHeldBack
---@return RaidNightBlock
local function heldBack(held)
  return {
    kind = "stats",
    items = {
      { label = "Chat lines", value = tostring(held.chat) },
      { label = "Addon messages", value = tostring(held.addon) },
      { label = "Invites", value = tostring(held.invites) },
      { label = "Group moves", value = tostring(held.moves) },
      { label = "Handed out", value = tostring(held.given) },
    },
  }
end

---@param ctx RaidNightViewContext
---@return RaidNightBlock[]
function Views.test(ctx)
  local blocks = {}
  local test = ctx.test
  if not test then
    return blocks
  end
  local groupNotes = notes(test)
  for i = 1, #GROUPS do
    local note = groupNotes[i] ~= "" and groupNotes[i] or nil
    -- the first heading carries the one action that is about the whole test
    local reset = i == 1 and { text = "Reset the test", action = { type = "test", step = "reset" } } or nil
    add(blocks, { kind = "section", text = GROUPS[i].title, note = note, button = reset })
    for _, option in ipairs(GROUPS[i].options) do
      local button = { text = option.button, action = { type = "test", step = option.step } }
      add(blocks, { kind = "option", text = option.text, button = button })
    end
  end
  add(blocks, { kind = "section", text = "Kept from the game" })
  add(blocks, heldBack(test.held))
  return blocks
end
