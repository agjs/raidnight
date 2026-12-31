-- Events: one frame for game events, plus internal topics ("plan", "session", "loot", "roster", "tour", and for
-- the leader's desk telling the raid "drops" and "roll") for state
-- changes.
-- A handler that fails is reported to the game's error handler and the others still run.
local _, ns = ...
---@alias RaidNightTopic "plan"|"session"|"loot"|"roster"|"tour"|"drops"|"roll"
---@alias RaidNightHandler fun(name: string, ...: any)

---@class CoreEvents
local Events = ns.module("Core.Events")

---@type table<string, RaidNightHandler[]>
local gameHandlers = {}
---@type table<RaidNightTopic, RaidNightHandler[]>
local topicHandlers = {}
---@type ForeverFrame
local frame = CreateFrame("Frame")
---@type fun(event: string)?
local diverted -- while set (test mode), game events go to this function and not to the handlers

---@param err any
local function report(err)
  local handler = geterrorhandler and geterrorhandler()
  if handler then
    handler(err)
  end
end

---@param list RaidNightHandler[]
---@param ... any
local function run(list, ...)
  for i = 1, #list do
    local ok, err = pcall(list[i], ...)
    if not ok then
      report(err)
    end
  end
end

-- During a boss fight the game may hand over values an addon cannot look at ("secret values"): comparing one or
-- using it as text raises an error. An event that carries one is passed on with nil in its place, so every
-- handler only ever needs to check for nil.
---@type (fun(value: any): boolean)?
local isSecret = issecretvalue

---@param ... any
---@return any ...
local function withoutSecrets(...)
  local count = select("#", ...)
  local args = { ... }
  ---@cast isSecret -? -- only the OnEvent handler calls this, inside `if isSecret`
  for i = 1, count do
    if isSecret(args[i]) then
      args[i] = nil
    end
  end
  return unpack(args, 1, count)
end

frame:SetScript("OnEvent", function(_, event, ...)
  if diverted then
    diverted(event)
    return
  end
  local list = gameHandlers[event]
  if not list then
    return
  end
  if isSecret then
    for i = 1, select("#", ...) do
      if isSecret((select(i, ...))) then
        run(list, event, withoutSecrets(...))
        return
      end
    end
  end
  run(list, event, ...)
end)

-- Listen to a game event. Registers the event on first use.
---@param event string a game event
---@param fn RaidNightHandler
function Events.on(event, fn)
  local list = gameHandlers[event]
  if not list then
    list = {}
    gameHandlers[event] = list
    -- An event the client does not have must not stop the rest of the addon from starting.
    local ok, err = pcall(frame.RegisterEvent, frame, event)
    if not ok then
      report(err)
    end
  end
  list[#list + 1] = fn
end

-- Test mode: while `fn` is given, the handlers hear nothing from the game. `fn` gets the name of each game event
-- instead, and the handlers hear only what Events.pretend tells them. Nil puts the game back.
---@param fn fun(event: string)?
function Events.divert(fn)
  diverted = fn
end

-- Tells the handlers of a game event that it happened, without the game.
---@param event string
---@param ... any
function Events.pretend(event, ...)
  local list = gameHandlers[event]
  if list then
    run(list, event, ...)
  end
end

-- Internal pub/sub between the features and the window.
---@param topic RaidNightTopic
---@param fn RaidNightHandler
function Events.subscribe(topic, fn)
  local list = topicHandlers[topic]
  if not list then
    list = {}
    topicHandlers[topic] = list
  end
  list[#list + 1] = fn
end

---@param topic RaidNightTopic
---@param ... any
function Events.emit(topic, ...)
  local list = topicHandlers[topic]
  if list then
    run(list, topic, ...)
  end
end
