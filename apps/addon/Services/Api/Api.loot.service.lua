-- Items and loot: quality, the open loot window, and handing out as master looter.
local _, ns = ...
---@class RaidNightLootSlot
---@field slot integer
---@field link string
---@field quality integer?

---@class ServicesApi
local Api = ns.module("Services.Api")
local call, plain = Api.call, Api.plain

-- 0 poor ... 4 epic, 5 legendary; nil when the client does not know the item yet.
---@param itemLinkOrId string|integer
---@return integer?
function Api.itemQuality(itemLinkOrId)
  local item = C_Item
  if item and item.GetItemInfo then
    local _, _, quality = call(item.GetItemInfo, itemLinkOrId)
    return plain(quality)
  end
  return nil
end

-- The items in the open loot window: { { slot, link, quality }, ... }. Coins and currencies are left out.
-- The quality comes from the loot slot itself, which knows it even before the client has loaded the item.
---@return RaidNightLootSlot[]
function Api.lootSlots()
  local slots = {}
  local count = call(GetNumLootItems) or 0
  for slot = 1, count do
    local link = plain(call(GetLootSlotLink, slot))
    if link then
      local _, _, _, _, quality = call(GetLootSlotInfo, slot)
      slots[#slots + 1] = { slot = slot, link = link, quality = plain(quality) }
    end
  end
  return slots
end

-- Which corpse or chest the open loot comes from, as the game's own id. Nil when the game does not say.
---@return string?
function Api.lootSource()
  for slot = 1, call(GetNumLootItems) or 0 do
    local source = plain(call(GetLootSourceInfo, slot))
    if type(source) == "string" then
      return source
    end
  end
  return nil
end

-- True when you are the master looter and may hand out the open loot.
---@return boolean
function Api.canGiveLoot()
  return call(IsMasterLooter) == true and (call(GetNumLootItems) or 0) > 0
end

-- The one candidate the game offers for a loot slot that `matches` picks out, or nil when it fits none, or two
-- (the game may show first names only): there is no taking a hand-over back.
---@param slot integer
---@param matches fun(candidateName: string): boolean
---@return integer?
local function candidateFor(slot, matches)
  local found
  for candidate = 1, Api.MAX_RAID do
    local name = plain(call(GetMasterLootCandidate, slot, candidate))
    if name and matches(name) then
      if found then
        return nil
      end
      found = candidate
    end
  end
  return found
end

-- Whether the game offers the player meant as a receiver of the item in a loot slot: it does not for a player who
-- is too far away, or who was not there for the kill.
---@param slot integer
---@param matches fun(candidateName: string): boolean
---@return boolean
function Api.isLootCandidate(slot, matches)
  return Api.canGiveLoot() and candidateFor(slot, matches) ~= nil
end

-- Gives the item in a loot slot to a player, as master looter. Returns true when the game was asked to.
-- `matches(candidateName)` says whether a candidate is the player meant.
---@param slot integer
---@param matches fun(candidateName: string): boolean
---@return boolean
function Api.giveLoot(slot, matches)
  if not Api.canGiveLoot() then
    return false
  end
  local found = candidateFor(slot, matches)
  return found ~= nil and (pcall(GiveMasterLoot, slot, found))
end
