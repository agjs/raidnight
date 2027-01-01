-- LootDesk: which loot is open. A hand-over cannot be taken back, so the desk gives an item by itself only when it
-- can show that the loot in front of it is the one the roll was made on: the same corpse by the game's own id, or,
-- when the game hides the id, the same opening of the loot window.
local _, ns = ...
---@class FeaturesLootDeskCorpse
---@field isOpen boolean whether the game said the loot window opened, and not yet that it closed
---@field token integer goes up each time the loot window opens or closes
local Corpse = ns.module("Features.LootDesk.corpse")
---@type FeaturesLootDeskRules
local Rules = ns.module("Features.LootDesk.rules")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")

Corpse.isOpen = false
Corpse.token = 0

-- The game's id of the corpse or chest whose loot is open. Nil when none is open or the game does not say.
---@return string?
function Corpse.source()
  return Corpse.isOpen and Api.lootSource() or nil
end

-- The loot as it is now, to compare with later.
---@return RaidNightLootStamp
function Corpse.stamp()
  return { source = Corpse.source(), token = Corpse.token }
end

-- Whether the loot that is open now is surely the one the stamp was made on.
---@param stamp RaidNightLootStamp?
---@return boolean
function Corpse.isSame(stamp)
  return Rules.isSameLoot(stamp, Corpse.isOpen and Corpse.stamp() or nil)
end

---@param isOpen boolean
local function changed(isOpen)
  Corpse.isOpen = isOpen
  Corpse.token = Corpse.token + 1
end

-- The loot window was put aside without the game saying so: test mode starts or ends.
function Corpse.reset()
  changed(false)
end

-- Listens first, so the rest of the desk sees the new opening when it hears of it.
function Corpse.init()
  Events.on("LOOT_OPENED", function()
    changed(true)
  end)
  Events.on("LOOT_CLOSED", function()
    changed(false)
  end)
end
