-- What one installed game holds, shared by the mock's modules: what a test set up (state) and what the addon did
-- to the client (registry). Both are fresh after every install.
---@class MockContext
---@field SECRET table stands for a value the game hides during a boss fight
---@field registry table<string, any> what the addon did to the client; reset on every install
---@field state table<string, any> what a test set up; reset on every install
local context = {
  SECRET = {},
  registry = {},
  state = {},
}

local function newRegistry()
  return {
    frames = {},
    events = {},
    printed = {},
    errors = {},
    said = {},
    sent = {},
    invited = {},
    rolled = {},
    given = {},
    moved = {},
  }
end

local function newState()
  return {
    name = "Brakk Stonehollow",
    leader = true,
    assistant = false,
    raid = true,
    instance = true,
    members = {}, -- { { name, class, online, dead, rank }, ... }
    buffs = {}, -- [name] = { buff names }
    loot = {}, -- item links in the open loot window
    masterLooter = false,
    quality = {}, -- [item id] = quality; anything else is epic
    noSuchItem = {}, -- [item id] = true for an item the game has never heard of
    meter = {}, -- { { name = "Boss", dmg = { { name, amount }, ... }, heal = {...}, taken = {...} }, ... }
    sendFails = 0, -- this many addon messages are refused before sending works again
    uncached = false, -- the client knows nothing about items yet
    deflate = false, -- the game's own compression is there
    screen = { 1365, 768 }, -- the screen in interface units: 16:9 at the game's default scale
    fonts = {}, -- [file name] = true for a font file of the addon that is there
    cursor = { 0, 0 }, -- where the mouse is, from the screen's bottom left
  }
end

function context.reset(initial)
  context.registry = newRegistry()
  context.state = newState()
  for key, value in pairs(initial or {}) do
    context.state[key] = value
  end
end

return context
