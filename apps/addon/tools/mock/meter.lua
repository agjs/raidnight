-- The damage meter.
local context = require("mock.context")

local meter = {}

local KINDS = { [0] = "dmg", [2] = "heal", [7] = "taken" }
-- The number the mock's meter lists deaths under, when a test gives it one: state.deathsType.
local DEATHS = 9

function meter.install()
  local state = context.state
  _G.C_DamageMeter = {
    IsDamageMeterAvailable = function()
      return true
    end,
    GetAvailableCombatSessions = function()
      local out = {}
      for index, fight in ipairs(state.meter) do
        out[index] = { sessionID = index, name = fight.name, durationSeconds = state.meterSeconds or 300 }
      end
      return out
    end,
    GetCombatSessionFromID = function(id, kind)
      local fight = state.meter[id]
      local field = (state.meterDeaths and kind == DEATHS) and "died" or KINDS[kind]
      local rows = fight and fight[field] or {}
      local sources = {}
      for index, row in ipairs(rows) do
        sources[index] = { name = row[1], totalAmount = row[2] }
      end
      return { combatSources = sources }
    end,
  }
  -- a client whose meter counts deaths lists the type; the others do not
  _G.Enum.DamageMeterType = state.meterDeaths and { Deaths = DEATHS } or nil
end

return meter
