-- Addon messages: what one player's addon sends to the others'.
local _, ns = ...
---@class ServicesApi
local Api = ns.module("Services.Api")

---@param prefix string
---@return boolean
function Api.registerPrefix(prefix)
  local chat = C_ChatInfo
  if chat and chat.RegisterAddonMessagePrefix then
    Api.call(chat.RegisterAddonMessagePrefix, prefix)
    return true
  end
  return false
end

-- Sends one addon message to the group. Returns true when the game accepted it.
---@param prefix string
---@param message string
---@return boolean
function Api.sendToGroup(prefix, message)
  local chat = C_ChatInfo
  if not (chat and chat.SendAddonMessage and Api.inGroup()) then
    return false
  end
  local ok, result = pcall(chat.SendAddonMessage, prefix, message, Api.groupChannel())
  if not ok then
    return false
  end
  -- older clients return true or false; newer ones return a result code where 0 is success
  return result == true or result == 0 or result == nil
end
