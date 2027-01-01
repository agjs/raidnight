-- The one part of Text that touches the game: it prints to the player's chat.
local _, ns = ...
---@class CoreText
local Text = ns.module("Core.Text")

---@param msg string
function Text.say(msg)
  print(Text.color("brass", "Raid Night:") .. " " .. msg)
end

-- A line about what test mode did in place of the game, marked so that it cannot be taken for the real thing.
---@param msg string
function Text.sayAsTest(msg)
  Text.say(Text.color("muted", "[Test]") .. " " .. msg)
end
