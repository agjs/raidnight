-- Loot: what to say in raid chat about a roll. Pure.
local _, ns = ...
---@class FeaturesLoot
local Loot = ns.module("Features.Loot")
---@type CoreText
local Text = ns.module("Core.Text")

---@param link string
---@param reservedNames string[]?
---@return string
function Loot.announceStart(link, reservedNames)
  if reservedNames and #reservedNames > Loot.MAX_NAMES_IN_CHAT then
    return link .. " is reserved by " .. #reservedNames .. " players. Those players: /roll now."
  end
  if reservedNames and #reservedNames > 0 then
    return link .. " is reserved by " .. Text.list(reservedNames) .. ". Those players: /roll now."
  end
  return link .. " has no reserves. Anyone who can use it: /roll now."
end

---@param link string
---@param result RaidNightRollResult
---@return string
function Loot.announceResult(link, result)
  if #result.winners == 0 then
    return "Nobody rolled for " .. link .. "."
  end
  if #result.winners > 1 then
    return Text.list(result.winners) .. " tied on " .. result.high .. " for " .. link .. ". Those players: /roll again."
  end
  return result.winners[1] .. " wins " .. link .. " with " .. result.high .. "."
end
