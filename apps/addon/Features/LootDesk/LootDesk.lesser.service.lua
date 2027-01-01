-- LootDesk: giving an item to a player the leader picks, and the uncommon and rare items nobody reserved. Those
-- are not rolled for: the master looter gives each to a raid member or keeps it, with a click, or tells the desk
-- once to send them all the master looter's way.
local _, ns = ...
---@class FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@class FeaturesLootDeskLesser
local Lesser = ns.module("Features.LootDesk.lesser")
---@type FeaturesLootDeskGive
local Give = ns.module("Features.LootDesk.give")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreText
local Text = ns.module("Core.Text")

---@type table<integer, { name: string, t: number }> what was given by a click on a name, by item id
local byClick = {}

-- Gives an item of the open loot to the raid member the leader picked. Returns true, or false and a sentence.
---@param itemId integer
---@param name string
---@return boolean, string?
function Desk.giveTo(itemId, name)
  local ok, err = Give.hand(itemId, name)
  if ok then
    byClick[itemId] = { name = name, t = Api.now() }
  end
  return ok, err
end

---@param itemId integer
---@return boolean, string?
function Desk.giveToMe(itemId)
  local me = Api.playerName()
  if not me then
    return false, "The game does not say who you are right now. Try again in a moment."
  end
  return Desk.giveTo(itemId, me)
end

-- Gives every uncommon and rare item nobody reserved to the master looter. Returns how many went, and the first
-- sentence about one that did not.
---@return integer given
---@return string? problem
function Desk.giveLesserToMe()
  local count, problem = 0, nil
  for _, drop in ipairs(Desk.lesser()) do
    local ok, err = Desk.giveToMe(drop.id)
    count = count + (ok and 1 or 0)
    problem = problem or err
  end
  return count, problem
end

-- Whether the desk gave this item to this player by a click on their name a moment ago: the record then says
-- "given", also for an item it would otherwise not write down.
---@param itemId integer
---@param name string
---@return boolean
function Desk.givenByClick(itemId, name)
  local last = byClick[itemId]
  return last ~= nil and Api.now() - last.t <= Desk.GIVEN_SECONDS and Text.sameName(last.name, name)
end

-- With the setting "me", the lesser items of a loot the master looter opens go to them at once.
function Lesser.init()
  Events.on("LOOT_OPENED", function()
    if Desk.lesserMode() == "me" and Api.canGiveLoot() then
      Desk.giveLesserToMe()
    end
  end)
end
