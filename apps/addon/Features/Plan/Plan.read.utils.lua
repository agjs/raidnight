-- Turns what arrived into a plan: every part is checked in turn, and the result is a clean copy. Pure.
local _, ns = ...
---@class FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesPlanCheck
local Check = ns.module("Features.Plan.Check")
---@type FeaturesPlanRaid
local Raid = ns.module("Features.Plan.Raid")
---@type FeaturesPlanPlayers
local Players = ns.module("Features.Plan.Players")
---@type FeaturesPlanBosses
local Bosses = ns.module("Features.Plan.Bosses")
---@type FeaturesPlanItems
local Items = ns.module("Features.Plan.Items")

-- Why this is not a plan this addon can read, or nil when it is one.
---@param raw any
---@return string?
local function envelopeProblem(raw)
  if type(raw) ~= "table" or raw.kind ~= "plan" then
    return "That text is not a raid plan. Copy it from the raid's page."
  end
  if raw.v ~= Plan.VERSION then
    return "That plan is from a newer Raid Night. Update the addon and try again."
  end
  return nil
end

-- Plan.read(raw) -> plan, or nil and a sentence a player can read.
---@param raw any
---@return RaidNightPlan?, string?
function Plan.read(raw)
  local problem = envelopeProblem(raw)
  if problem then
    return nil, problem
  end
  local raid, raidErr = Raid.read(raw.raid)
  if not raid then
    return nil, raidErr
  end
  local players, playersErr = Players.read(raw.players)
  if not players then
    return nil, playersErr
  end
  local bosses, bossesErr = Bosses.read(raw.bosses, #players)
  if not bosses then
    return nil, bossesErr
  end
  local items, itemsErr = Items.read(raw, #players)
  if not items then
    return nil, itemsErr
  end
  return {
    v = Plan.VERSION,
    kind = "plan",
    made = Check.isInteger(raw.made) and raw.made or 0,
    raid = raid,
    players = players,
    bosses = bosses,
    reserves = items.reserves,
    holds = items.holds,
    sales = items.sales,
  }
end
