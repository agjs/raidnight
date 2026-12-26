-- Game events: registering one the client does not have is an error (tools/forever-events.lua).
local context = require("mock.context")

local events = {}

local KNOWN_EVENTS = {}
for _, name in ipairs(require("forever-events")) do
  KNOWN_EVENTS[name] = true
end

-- The RegisterEvent method of a frame; error level 2 points at the code that called it.
function events.register(self, event)
  if not KNOWN_EVENTS[event] then
    error('Attempt to register unknown event "' .. tostring(event) .. '"', 2)
  end
  local registry = context.registry
  registry.events[event] = registry.events[event] or {}
  table.insert(registry.events[event], self)
end

-- Fire a game event on every frame that registered it.
function events.fire(event, ...)
  for _, frame in ipairs(context.registry.events[event] or {}) do
    local handler = frame._scripts.OnEvent
    if handler then
      handler(frame, event, ...)
    end
  end
end

return events
