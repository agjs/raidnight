-- A mock of the WoW: Forever client for integration tests: frames, events, timers, chat, a raid group, loot and
-- the damage meter. It is strict where the real client is strict:
--   * registering an event the client does not have is an error (tools/forever-events.lua);
--   * calling a method an interface object does not have is an error (tools/forever-widgets.lua).
-- Timers do not run by themselves: a test moves time forward with advance(seconds).
-- This file is what tests require; the parts live in tools/mock/.
local context = require("mock.context")
local events = require("mock.events")
local screen = require("mock.screen")
local time = require("mock.time")

local parts = {
  require("mock.system"),
  require("mock.widgets"),
  time,
  require("mock.group"),
  require("mock.chat"),
  require("mock.loot"),
  require("mock.meter"),
}

local mock = {
  fire = events.fire,
  advance = time.advance,
  now = time.now,
  loadToc = require("mock.loader").loadToc,
  click = screen.click,
  hasButton = screen.hasButton,
  marked = screen.marked,
  texts = screen.texts,
  shows = screen.shows,
  squeezedTexts = screen.squeezedTexts,
  button = screen.button,
  first = screen.first,
}

-- A fresh game. `initial` replaces fields of the default state (mock/context.lua).
function mock.install(initial)
  context.reset(initial)
  time.reset()
  mock.registry, mock.state, mock.SECRET = context.registry, context.state, context.SECRET
  for _, part in ipairs(parts) do
    part.install()
  end
  return mock
end

return mock
