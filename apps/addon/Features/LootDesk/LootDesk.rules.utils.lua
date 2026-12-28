-- LootDesk: the desk's decisions about one item. Pure.
--   info: what the plan says, { reserved = { full names }, heldFor = full name or nil, price = gold or nil }
--   result: a finished roll, { winners, high } or nil
---@class RaidNightNextStep
---@field type "give"|"roll"
---@field item integer

local _, ns = ...
---@class FeaturesLootDeskRules
local Rules = ns.module("Features.LootDesk.rules")

-- Why a drop is not rolled for, as a sentence, or nil when it is.
---@param drop RaidNightDrop
---@param info RaidNightDeskInfo
---@return string?
function Rules.refusal(drop, info)
  if info.heldFor then
    return drop.name .. " is held for " .. info.heldFor .. ": it goes to them without a roll."
  end
  if info.price then
    return drop.name .. " is for sale at " .. info.price .. " gold: it is not rolled for."
  end
  return nil
end

-- Who the item goes to as things stand: the player it is held for, or the single winner of its roll.
---@param info RaidNightDeskInfo
---@param result RaidNightRollResult?
---@return string?
function Rules.receiver(info, result)
  if info.heldFor then
    return info.heldFor
  end
  if result and #result.winners == 1 then
    return result.winners[1]
  end
  return nil
end

-- Whether a finished roll is a tie that gets another roll.
---@param result RaidNightRollResult
---@param rerolls integer
---@param maxRerolls integer
---@return boolean
function Rules.rollsAgain(result, rerolls, maxRerolls)
  return #result.winners > 1 and rerolls < maxRerolls
end

-- What to do next with the loot that is still in the window, from the top: give an item whose receiver is known, or
-- roll for one nobody has rolled for. Items for sale and rolls without a single winner are the leader's to settle.
-- `left` holds what was tried and failed: after "roll" the item is still given once the leader has rolled for it.
-- Nil when nothing is left to do.
---@param drops RaidNightDrop[]
---@param infoFor fun(itemId: integer): RaidNightDeskInfo
---@param resultFor fun(itemId: integer): RaidNightRollResult?
---@param left table<integer, "roll"|"give">
---@return RaidNightNextStep?
function Rules.nextStep(drops, infoFor, resultFor, left)
  for i = 1, #drops do
    local id = drops[i].id
    local info, result = infoFor(id), resultFor(id)
    if Rules.receiver(info, result) then
      if left[id] ~= "give" then
        return { type = "give", item = id }
      end
    elseif not (left[id] or result or Rules.refusal(drops[i], info)) then
      return { type = "roll", item = id }
    end
  end
  return nil
end
