-- Chat: the game's message formats, and saying something to the group.
local _, ns = ...
---@class RaidNightChatFormats
---@field roll string
---@field loot string[]
---@field selfLoot string[]

---@class ServicesApi
local Api = ns.module("Services.Api")
---@type CoreText
local Text = ns.module("Core.Text")

-- The game's own message formats in the client's language, with English as the fallback.
---@return RaidNightChatFormats
function Api.chatFormats()
  return {
    roll = _G.RANDOM_ROLL_RESULT or "%s rolls %d (%d-%d)",
    loot = { _G.LOOT_ITEM_MULTIPLE or "%s receives loot: %sx%d.", _G.LOOT_ITEM or "%s receives loot: %s." },
    selfLoot = {
      _G.LOOT_ITEM_SELF_MULTIPLE or "You receive loot: %sx%d.",
      _G.LOOT_ITEM_SELF or "You receive loot: %s.",
      _G.LOOT_ITEM_PUSHED_SELF_MULTIPLE or "You receive item: %sx%d.",
      _G.LOOT_ITEM_PUSHED_SELF or "You receive item: %s.",
    },
  }
end

-- Says something to the raid (or the party). A chat line holds 255 characters: a longer text goes out as up to
-- three lines, broken between words and never inside an item link.
---@param text string
---@return boolean
function Api.sayToGroup(text)
  if not Api.inGroup() then
    return false
  end
  local channel = Api.groupChannel()
  local send = (C_ChatInfo and C_ChatInfo.SendChatMessage) or SendChatMessage
  if type(send) ~= "function" then
    return false
  end
  local lines = Text.chatLines(text, 255, 3)
  local sent = #lines > 0
  for i = 1, #lines do
    sent = pcall(send, lines[i], channel) and sent
  end
  return sent
end
