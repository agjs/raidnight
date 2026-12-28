-- LootDesk: handing an item to the player it goes to, as master looter.
---@class RaidNightGiven
---@field item integer
---@field receiver string
---@field left integer copies that stay in the window once it has gone
---@field t number

local _, ns = ...
---@class FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@type FeaturesLootDeskRules
local Rules = ns.module("Features.LootDesk.rules")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreText
local Text = ns.module("Core.Text")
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

-- What became of the item given last, by the open loot window: "waiting" while it is still there, "refused" when it
-- never left, nil when it is gone or nothing was given. A roll whose item is gone is used up.
---@return "waiting"|"refused"|nil state
---@return integer? itemId
---@return string? receiver
function Desk.checkGiven()
  local last = given
  if not last then
    return nil
  end
  local _, copies = slotOf(last.item)
  if copies > last.left and isOnItsWay(last.item) then
    return "waiting", last.item, last.receiver
  end
  given = nil
  if copies > last.left then
    return "refused", last.item, last.receiver
  end
  Desk.consume(last.item)
  return nil
end

-- A player who won a roll and was not handed the item yet, or nil.
---@return string?
function Desk.waitingWinner()
  for itemId, result in pairs(Desk.results) do
    if #result.winners == 1 and not (given and given.item == itemId) then
      return result.winners[1]
    end
  end
  return nil
end

-- Another corpse: what was given from the one before says nothing about this one.
function Desk.forgetGiven()
  given = nil
end

-- Gives the item to its receiver, as master looter. Returns true, or false and a sentence to show.
---@param itemId integer
---@return boolean, string?
function Desk.give(itemId)
  local receiver = Desk.receiver(itemId)
  if not receiver then
    return false, "Nobody has won that item yet."
  end
  if not Api.canGiveLoot() then
    return false, "Open the loot as master looter to hand it out, or trade it to " .. receiver .. "."
  end
  if isOnItsWay(itemId) then
    return false, "That item was just handed out. Wait a moment before giving another one."
  end
  local slot, copies = slotOf(itemId)
  if not slot then
    return false, "That item is no longer in the loot window."
  end
  local asked = Api.giveLoot(slot, function(candidate)
    return Text.sameName(candidate, receiver)
  end)
  if asked then
    given = { item = itemId, receiver = receiver, left = copies - 1, t = Api.now() }
    return true
  end
  return false, receiver .. " cannot be given that item right now. They may be too far away."
end
