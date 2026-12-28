-- LootDesk: the desk's decisions about one item. Pure.
--   info: what the plan says, { reserved = { full names }, heldFor = full name or nil, price = gold or nil }
--   result: a finished roll, { winners, high } or nil
---@class RaidNightNextStep
---@field type "give"|"roll"
---@field item integer

-- Which loot something happened on: the corpse's id when the game said it, and the count of the loot window's
-- openings and closings at that moment.
---@class RaidNightLootStamp
---@field source string?
---@field token integer

-- What the desk knows when it goes through the open loot by itself.
---@class RaidNightDeskLook
---@field info fun(itemId: integer): RaidNightDeskInfo
---@field result fun(itemId: integer): RaidNightRollResult?
---@field skipped table<integer, "roll"|"give"> what was tried and failed since the loot was opened
---@field isLeft fun(itemId: integer): boolean whether the item is the leader's for the rest of this corpse
---@field isProven fun(result: RaidNightRollResult): boolean whether the roll was made on this corpse and not used yet
---@field openRolls boolean whether a roll for an item the plan says nothing about may start

-- What the desk did not do by itself, for telling the leader.
---@class RaidNightDeskWaits
---@field left boolean? something in the window is the leader's to settle
---@field earlier string? the name of an item whose roll result cannot be shown to be of this corpse
---@field unplanned boolean? an item outside the plan was not rolled for, because this is not a boss's loot

local _, ns = ...
---@class FeaturesLootDeskRules
local Rules = ns.module("Features.LootDesk.rules")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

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

-- Whether the open loot is surely the one a stamp was made on: the same corpse by the game's id, or the same
-- opening of the loot window. `open` is the open loot's stamp, nil while the window is closed. When the game hides
-- the id, only the unbroken opening proves it.
---@param stamp RaidNightLootStamp?
---@param open RaidNightLootStamp?
---@return boolean
function Rules.isSameLoot(stamp, open)
  if not stamp or not open then
    return false
  end
  if stamp.source and open.source then
    return stamp.source == open.source
  end
  return stamp.token == open.token
end

-- The one member of the group this name means, by the name the group knows them by. Nil when the name fits nobody,
-- or two members: the game sometimes shows a first name only.
---@param members RaidNightMember[]
---@param name string
---@return string?
function Rules.memberNamed(members, name)
  local found
  for i = 1, #members do
    if Text.sameName(members[i].name, name) then
      if found then
        return nil
      end
      found = members[i].name
    end
  end
  return found
end

-- The test a master loot candidate must pass to be `receiver`: both names mean the same one member of the group.
-- Nil when the receiver is not one member of the group.
---@param members RaidNightMember[]
---@param receiver string
---@return (fun(candidateName: string): boolean)?
function Rules.candidateTest(members, receiver)
  local target = Rules.memberNamed(members, receiver)
  if not target then
    return nil
  end
  return function(candidateName)
    return Rules.memberNamed(members, candidateName) == target
  end
end

-- Whether loot opened at `now` is a boss's: the night's last fight was a kill of a boss of the plan, and it ended
-- at most `seconds` ago.
---@param session RaidNightSession?
---@param index RaidNightPlanIndex?
---@param now number
---@param seconds number
---@return boolean
function Rules.isBossLoot(session, index, now, seconds)
  local pull = session and session.pulls[#session.pulls]
  if not (pull and index and pull.kill and pull.d) then
    return false
  end
  local since = now - (pull.t + pull.d)
  return since >= 0 and since <= seconds and Plan.bossNumber(index, pull.name) ~= nil
end

-- What to do with a drop that has a finished roll: give it to the single winner of a roll made on this corpse.
---@param id integer
---@param result RaidNightRollResult
---@param look RaidNightDeskLook
---@return RaidNightNextStep? step
---@return "earlier"|"left"|nil why
local function afterRoll(id, result, look)
  if #result.winners ~= 1 then
    return nil, "left" -- a tie or nobody: the leader's to settle
  elseif look.isProven(result) then
    return { type = "give", item = id }
  end
  return nil, "earlier"
end

-- What to do with one drop, or nil and why it waits ("earlier", "unplanned" or "left").
---@param drop RaidNightDrop
---@param look RaidNightDeskLook
---@return RaidNightNextStep? step
---@return "earlier"|"unplanned"|"left"|nil why
local function stepFor(drop, look)
  local id = drop.id
  if look.isLeft(id) or look.skipped[id] == "give" then
    return nil, "left"
  end
  local info, result = look.info(id), look.result(id)
  if info.heldFor then
    return { type = "give", item = id }
  elseif result then
    return afterRoll(id, result, look)
  elseif look.skipped[id] or info.price then
    return nil, "left"
  elseif #info.reserved == 0 and not look.openRolls then
    return nil, "unplanned"
  end
  return { type = "roll", item = id }
end

-- What to do next with the loot that is still in the window, from the top: give an item whose receiver is known, or
-- roll for one nobody has rolled for. Items for sale, rolls without a single winner, a roll that cannot be shown to
-- be of this corpse and whatever was left to the leader before are the leader's to settle.
-- Returns the step, or nil and what waits for the leader.
---@param drops RaidNightDrop[]
---@param look RaidNightDeskLook
---@return RaidNightNextStep? step
---@return RaidNightDeskWaits? waits
function Rules.nextStep(drops, look)
  local waits = {}
  for i = 1, #drops do
    local step, why = stepFor(drops[i], look)
    if step then
      return step
    end
    waits.left = true
    if why == "earlier" then
      waits.earlier = waits.earlier or drops[i].name
    elseif why == "unplanned" then
      waits.unplanned = true
    end
  end
  return nil, waits
end
