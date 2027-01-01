-- What was handed out tonight, as the last panel of the Loot tab: the item, who got it and how. Pure.
local _, ns = ...
---@class UIViews
---@field AWARDS_SHOWN integer
local Views = ns.module("UI.Views")
---@type UIViewsParts
local Parts = ns.module("UI.Views.Parts")
---@type CoreText
local Text = ns.module("Core.Text")

local add, say = Parts.add, Parts.say

-- How many awards the list shows: the newest ones. Its heading counts them all.
Views.AWARDS_SHOWN = 6

---@type table<RaidNightHow, string>
local HOW = { reserve = "reserve roll", roll = "roll", held = "held", given = "given", looted = "looted" }

-- The roll the receiver won with, when the award was rolled for: its number, and whether it was for off spec.
---@param record RaidNightAward
---@return RaidNightRollRow?
local function winningRoll(record)
  for _, row in ipairs(record.rolls or {}) do
    if row[1] == record.to then
      return row
    end
  end
  return nil
end

-- How the item was won, in a few words: "reserve roll · 88", "off spec · 64", "held".
---@param record RaidNightAward
---@return string
local function how(record)
  local words = HOW[record.how] or record.how
  local row = winningRoll(record)
  if record.how == "roll" and row then
    words = row[3] == "off" and "off spec" or "main spec"
  end
  return words .. (row and (" \194\183 " .. row[2]) or "")
end

-- The newest awards, newest first, in a panel whose heading counts them all. Nothing when nothing was handed out.
---@param blocks RaidNightBlock[]
---@param session RaidNightSession?
function Views.handedOut(blocks, session)
  if not session or #session.loot == 0 then
    return
  end
  local rows = {}
  for i = #session.loot, math.max(1, #session.loot - Views.AWARDS_SHOWN + 1), -1 do
    local record = session.loot[i]
    local person = session.people[record.to]
    local who = person and { text = Text.firstWord(person.name), class = person.class } or say("Someone", "muted")
    add(rows, {
      kind = "line",
      parts = { say(record.name, "epic") },
      right = { who, say(" \194\183 " .. how(record), "muted") },
      item = { id = record.i, name = record.name },
    })
  end
  add(blocks, { kind = "panel", text = "Handed out tonight \194\183 " .. #session.loot, rows = rows })
end
