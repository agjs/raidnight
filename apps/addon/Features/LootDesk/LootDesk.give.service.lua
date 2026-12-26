-- LootDesk: handing an item to the player it goes to, as master looter.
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

-- Who the item goes to as things stand: the player it is held for, or the single winner of its roll.
---@param itemId integer
---@return string?
function Desk.receiver(itemId)
  return Rules.receiver(Desk.info(itemId), Desk.resultFor(itemId))
end

---@param itemId integer
---@return integer?
local function slotOf(itemId)
  local slots = Api.lootSlots()
  for i = 1, #slots do
    if Loot.itemId(slots[i].link) == itemId then
      return slots[i].slot
    end
  end
  return nil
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
  local slot = slotOf(itemId)
  if not slot then
    return false, "That item is no longer in the loot window."
  end
  local given = Api.giveLoot(slot, function(candidate)
    return Text.sameName(candidate, receiver)
  end)
  if given then
    return true
  end
  return false, receiver .. " cannot be given that item right now. They may be too far away."
end
