-- Loot: what to say in raid chat about a roll. Pure.
local _, ns = ...
---@class FeaturesLoot
local Loot = ns.module("Features.Loot")
---@type CoreText
local Text = ns.module("Core.Text")

-- `reservedNames` has a name twice when that player reserved the item twice: they are named once, with "x2", and
-- the raid is told that every reserve is a roll.
---@param link string
---@param reservedNames string[]?
---@return string
function Loot.announceStart(link, reservedNames)
  local names = Text.counted(reservedNames or {})
  if #names == 0 then
    return link .. " has no reserves. Anyone who can use it: /roll for main spec, /roll 99 for off spec."
  end
  local who = #names > Loot.MAX_NAMES_IN_CHAT and (#names .. " players") or Text.list(names)
  local how = #names < #reservedNames and "/roll now, once for each reserve." or "/roll now."
  return link .. " is reserved by " .. who .. ". Those players: " .. how
end

---@param link string
---@param result RaidNightRollResult
---@return string
function Loot.announceResult(link, result)
  if #result.winners == 0 then
    return "Nobody rolled for " .. link .. "."
  end
  local high = result.high .. (result.tier == "off" and " (off spec)" or "")
  if #result.winners > 1 then
    return Text.list(result.winners) .. " tied on " .. high .. " for " .. link .. ". Those players: /roll again."
  end
  return result.winners[1] .. " wins " .. link .. " with " .. high .. "."
end
