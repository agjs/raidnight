-- Reads the players of a plan. Pure.
local _, ns = ...
---@class FeaturesPlanPlayers
local Players = ns.module("Features.Plan.Players")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesPlanCheck
local Check = ns.module("Features.Plan.Check")

---@param raw any
---@return RaidNightPlanPlayer?
local function readPlayer(raw)
  if type(raw) ~= "table" or not Check.text(raw.n, 40) then
    return nil
  end
  return {
    id = Check.text(raw.id),
    n = raw.n,
    s = Check.text(raw.s, 40),
    c = Check.text(raw.c, 20),
    r = Check.ROLES[raw.r] and raw.r or nil,
    b = raw.b == true or nil,
  }
end

-- Players.read(raw) -> the players, or nil and a sentence a player can read.
---@param raw any
---@return RaidNightPlanPlayer[]?, string?
function Players.read(raw)
  if type(raw) ~= "table" or #raw == 0 or #raw > Plan.MAX_PLAYERS then
    return nil, "The plan has no players."
  end
  local players = {}
  for i = 1, #raw do
    local player = readPlayer(raw[i])
    if not player then
      return nil, "Player " .. i .. " in the plan has no name."
    end
    players[i] = player
  end
  return players
end
