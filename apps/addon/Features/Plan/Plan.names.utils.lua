-- Names: how a player or a boss the game shows is found in the plan. Pure.
--
-- Forever has no realms, and a character is a first name and a surname. The game may show "Brakk",
-- "Brakk Stonehollow" or "Brakk-Stonehollow", so a plan player is found under each of those.
local _, ns = ...
---@class FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type CoreText
local Text = ns.module("Core.Text")

---@param player RaidNightPlanPlayer
---@return string
function Plan.fullName(player)
  return player.s and (player.n .. " " .. player.s) or player.n
end

-- The plan's number for a name as the game shows it, or nil when that character is not in the plan.
---@param index RaidNightPlanIndex
---@param gameName string?
---@return integer?
function Plan.find(index, gameName)
  if type(gameName) ~= "string" or gameName == "" then
    return nil
  end
  local folded = Text.fold(gameName)
  local number = index.byFull[folded]
  if number then
    return number
  end
  -- one word: a first name on its own
  if not gameName:find("[%s%-]") then
    return index.byFirst[folded]
  end
  return nil
end

-- The number of the plan's boss with this name (or one of its other names), or nil.
---@param index RaidNightPlanIndex
---@param encounterName string?
---@return integer?
function Plan.bossNumber(index, encounterName)
  if type(encounterName) ~= "string" then
    return nil
  end
  return index.bossByName[Text.fold(encounterName)]
end
