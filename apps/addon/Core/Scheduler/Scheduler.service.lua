-- Scheduler: run something later, or once after a burst of events settles. No OnUpdate; uses C_Timer.
local _, ns = ...
---@class CoreScheduler
local Scheduler = ns.module("Core.Scheduler")

---@type table<string, integer>
local pending = {}

-- after(2, fn): run fn once, two seconds from now.
---@param delay number
---@param fn fun()
function Scheduler.after(delay, fn)
  C_Timer.After(delay, fn)
end

-- debounce("roster", 1, fn): many calls within a second run fn once, after the last call settles.
---@param key string
---@param delay number
---@param fn fun()
function Scheduler.debounce(key, delay, fn)
  local token = (pending[key] or 0) + 1
  pending[key] = token
  C_Timer.After(delay, function()
    if pending[key] == token then
      pending[key] = nil
      fn()
    end
  end)
end

-- cancel("roster"): a debounced call that has not run yet will not run.
---@param key string
function Scheduler.cancel(key)
  pending[key] = nil
end
