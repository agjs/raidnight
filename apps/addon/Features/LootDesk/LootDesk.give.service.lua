-- LootDesk: handing an item to the player it goes to, as master looter.
---@class RaidNightGiven
---@field item integer
---@field receiver string
---@field left integer copies that stay in the window once it has gone
---@field t number
---@field at RaidNightLootStamp the loot it was given from
---@field slot integer the loot slot it was given from
---@field result RaidNightDeskResult? the roll that gave it
---@field gone boolean? the game said its slot was emptied

local _, ns = ...
---@class FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@class FeaturesLootDeskGive
local Give = ns.module("Features.LootDesk.give")
---@type FeaturesLootDeskRules
local Rules = ns.module("Features.LootDesk.rules")
---@type FeaturesLootDeskCorpse
local Corpse = ns.module("Features.LootDesk.corpse")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type FeaturesLoot
local Loot = ns.module("Features.Loot")

---@type RaidNightGiven? the item given last, until the game has shown what became of it
local given

-- Who the item goes to as things stand: the player it is held for, or the single winner of its roll.
---@param itemId integer
---@return string?
function Desk.receiver(itemId)
  return Rules.receiver(Desk.info(itemId), Desk.resultFor(itemId))
end

---@param itemId integer
---@return integer?
---@return integer copies
local function slotOf(itemId)
  local slots = Api.lootSlots()
  local first, copies = nil, 0
  for i = 1, #slots do
    if Loot.itemId(slots[i].link) == itemId then
      first = first or slots[i].slot
      copies = copies + 1
    end
  end
  return first, copies
end

-- Whether the game has had no time yet to take this item out of the window. Giving it again now could hand a second
-- copy to the same winner.
---@param itemId integer
---@return boolean
local function isOnItsWay(itemId)
  return given ~= nil and given.item == itemId and Api.now() - given.t < Desk.GIVE_SECONDS
end

-- The hand-over went through: the roll that gave the item is used up. Never a later roll for another copy.
---@param last RaidNightGiven
local function useUp(last)
  if last.result and Desk.results[last.item] == last.result then
    Desk.consume(last.item)
  end
end

-- The game says a loot slot was emptied. When it is the one given from, the hand-over went through.
---@param slot integer?
function Desk.slotCleared(slot)
  if given and given.slot == slot and Corpse.isSame(given.at) then
    given.gone = true
  end
end

-- The loot window closed, so nothing more can be seen of the item given last. One that was seen to leave is done; its
-- roll is used up a moment later, so that the game's loot message still finds how the item was won. One that was not
-- is in doubt: returns its item id and the loot it was given from, for the desk to leave it to the leader.
---@return integer? itemId
---@return RaidNightLootStamp? at
function Desk.closeGiven()
  local last = given
  given = nil
  if not last then
    return nil
  end
  if not last.gone then
    return last.item, last.at
  end
  Scheduler.after(Desk.STEP_SECONDS, function()
    useUp(last)
  end)
  return nil
end

-- What became of the item given last, by the open loot window: "waiting" while it is still there, "refused" when it
-- did not leave in time, "unknown" when the open loot cannot be shown to be the one it was given from, nil when it
-- is gone or nothing was given. A roll whose item is gone is used up.
---@return "waiting"|"refused"|"unknown"|nil state
---@return integer? itemId
---@return string? receiver
function Desk.checkGiven()
  local last = given
  if not last then
    return nil
  end
  if not last.gone and not Corpse.isSame(last.at) then
    given = nil
    return "unknown", last.item, last.receiver
  end
  local _, copies = slotOf(last.item)
  local isThere = not last.gone and copies > last.left
  if isThere and isOnItsWay(last.item) then
    return "waiting", last.item, last.receiver
  end
  given = nil
  if isThere then
    return "refused", last.item, last.receiver
  end
  useUp(last)
  return nil
end

-- A player who won a roll of this session and was not handed the item yet, or nil.
---@return string?
function Desk.waitingWinner()
  for itemId, result in pairs(Desk.results) do
    if #result.winners == 1 and Desk.rolledOn(result) and not (given and given.item == itemId) then
      return result.winners[1]
    end
  end
  return nil
end

-- Another corpse: what was given from the one before says nothing about this one.
function Desk.forgetGiven()
  given = nil
end

-- Why an item cannot be handed to `receiver` right now, as a sentence. When it can: nil, then the slot it is in,
-- how many copies of it the window holds, and the test that picks the receiver among the game's candidates.
---@param itemId integer
---@param receiver string
---@return string? why
---@return integer? slot
---@return integer? copies
---@return (fun(candidateName: string): boolean)? isReceiver
local function blocked(itemId, receiver)
  if not Api.canGiveLoot() then
    return "Open the loot as master looter to hand it out, or trade it to " .. receiver .. "."
  end
  local slot, copies = slotOf(itemId)
  if not slot then
    return "That item is no longer in the loot window."
  end
  if isOnItsWay(itemId) then
    return "That item was just handed out. Wait a moment before giving another one."
  end
  -- the receiver must be one member of the raid, and the candidate the game offers must be that same member
  local isReceiver = Rules.candidateTest(Api.members(), receiver)
  if not isReceiver then
    return receiver .. " is not one player of this raid. Hand the item out in the game's own loot window."
  end
  if not Api.isLootCandidate(slot, isReceiver) then
    return receiver .. " cannot be given that item right now. They may be too far away."
  end
  return nil, slot, copies, isReceiver
end

-- Hands an item to a player, as master looter. Returns true, or false and a sentence to show.
---@param itemId integer
---@param receiver string
---@return boolean, string?
function Give.hand(itemId, receiver)
  local why, slot, copies, isReceiver = blocked(itemId, receiver)
  if why or not (slot and copies and isReceiver) then
    return false, why
  end
  -- written down before the game is asked: its answer may come at once
  local asked =
    { item = itemId, receiver = receiver, left = copies - 1, t = Api.now(), at = Corpse.stamp(), slot = slot }
  asked.result = Desk.resultFor(itemId)
  local before = given
  given = asked
  if Api.giveLoot(slot, isReceiver) then
    return true
  end
  given = before
  return false, receiver .. " cannot be given that item right now. They may be too far away."
end

-- Gives the item to its receiver, as master looter. Returns true, or false and a sentence to show.
---@param itemId integer
---@return boolean, string?
function Desk.give(itemId)
  local receiver = Desk.receiver(itemId)
  if not receiver then
    return false, "Nobody has won that item yet."
  end
  return Give.hand(itemId, receiver)
end

-- Why the item cannot be handed to its receiver right now, as a sentence for the window, or nil when it can, or
-- when it has no receiver yet.
---@param itemId integer
---@return string?
function Desk.whyNotGive(itemId)
  local receiver = Desk.receiver(itemId)
  return receiver and (blocked(itemId, receiver)) or nil
end
