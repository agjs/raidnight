-- Chat lines and addon messages, with the client's length limit.
local context = require("mock.context")

local chat = {}

function chat.install()
  local state, registry = context.state, context.registry
  _G.C_ChatInfo = {
    RegisterAddonMessagePrefix = function()
      return 0
    end,
    SendAddonMessage = function(prefix, message, channel)
      if state.sendFails > 0 then
        state.sendFails = state.sendFails - 1
        return 3
      end
      assert(#message <= 255, "an addon message holds at most 255 characters")
      table.insert(registry.sent, { prefix = prefix, message = message, channel = channel })
      return 0
    end,
    SendChatMessage = function(text, channel)
      assert(#text <= 255, "a chat line holds at most 255 characters")
      table.insert(registry.said, { text = text, channel = channel })
    end,
  }
  _G.RandomRoll = function(low, high)
    table.insert(registry.rolled, { low, high })
  end
  _G.date = os.date
end

return chat
