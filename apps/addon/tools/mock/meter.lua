-- The damage meter.
local context = require("mock.context")

local meter = {}

local KINDS = { [0] = "dmg", [2] = "heal", [7] = "taken" }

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
      local rows = fight and fight[KINDS[kind]] or {}
      local sources = {}
      for index, row in ipairs(rows) do
        sources[index] = { name = row[1], totalAmount = row[2] }
      end
      return { combatSources = sources }
    end,
  }
end

return meter
