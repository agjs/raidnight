-- Timers and time. Timers do not run by themselves: a test moves time forward with advance(seconds).
local time = {}

local timers, clock

function time.reset()
  timers, clock = {}, 1767040000
end

function time.install()
  _G.C_Timer = {
    After = function(delay, callback)
      table.insert(timers, { at = clock + delay, fn = callback, n = #timers })
    end,
  }
  _G.GetServerTime = function()
    return clock
  end
end

local function runsBefore(timer, other)
  return timer.at < other.at or (timer.at == other.at and timer.n < other.n)
end

-- The index of the timer to run next among those due by `target`.
local function nextDue(target)
  local nextIndex
  for index, timer in ipairs(timers) do
    if timer.at <= target and (not nextIndex or runsBefore(timer, timers[nextIndex])) then
      nextIndex = index
    end
  end
  return nextIndex
end

-- Move time forward, running the timers that come due, in order.
function time.advance(seconds)
  local target = clock + seconds
  while true do
    local nextIndex = nextDue(target)
    if not nextIndex then
      break
    end
    local timer = table.remove(timers, nextIndex)
    clock = math.max(clock, timer.at)
    timer.fn()
  end
  clock = target
end

function time.now()
  return clock
end

return time
