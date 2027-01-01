-- Sync, the loot: the leader's addon tells the raid's addons what dropped, which item is rolled for and how the
-- roll ended, so that every player's Loot tab shows the same roll. Only a leader or an assistant is listened to,
-- and what is heard only changes what a player sees: it never gives, rolls or says anything.
local _, ns = ...
---@class FeaturesSync
---@field LOOT_PREFIX string
local Sync = ns.module("Features.Sync")
---@class FeaturesSyncLoot
local SyncLoot = ns.module("Features.Sync.Loot")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@type FeaturesLoot
local Loot = ns.module("Features.Loot")

Sync.LOOT_PREFIX = "RaidNightLoot"

---@type table<string, { parts: integer, items: { id: integer, name: string }[], got: integer }> by sender
local gathering = {}

---@return boolean
local function mayTell()
  return Api.inGroup() and Api.canLead()
end

---@param line string
local function tell(line)
  Api.sendToGroup(Sync.LOOT_PREFIX, line)
end

-- The desk read a loot window of its own: the raid is told what is in it.
---@param drops RaidNightDrop[]
local function onDrops(_, drops)
  if not mayTell() then
    return
  end
  for _, line in ipairs(Sync.dropLines(drops)) do
    tell(line)
  end
end

-- A roll of this player's desk started, ended or was called off.
---@param what "start"|"end"|"cancel"
---@param roll RaidNightRoll
---@param result RaidNightRollResult?
local function onRoll(_, what, roll, result)
  if roll.following or not mayTell() then
    return
  end
  if what == "start" then
    -- a roll-off is for the tied players, whom no plan names
    tell(Sync.rollLine(roll, Loot.ROLL_SECONDS, (roll.rerolls or 0) > 0))
  elseif what == "end" and result then
    tell(Sync.endLine(roll.i, result))
  elseif what == "cancel" then
    tell(Sync.cancelLine(roll.i))
  end
end

-- The parts of what dropped, put together: the list is taken once every part is here.
---@param sender string
---@param news RaidNightLootNews
local function gather(sender, news)
  local key = Text.fold(sender)
  if news.part == 1 or not gathering[key] or gathering[key].parts ~= news.parts then
    gathering[key] = { parts = news.parts, items = {}, got = 0 }
  end
  local held = gathering[key]
  held.got = held.got + 1
  for _, item in ipairs(news.items or {}) do
    held.items[#held.items + 1] = item
  end
  if held.got >= held.parts then
    gathering[key] = nil
    Desk.followDrops(held.items)
  end
end

---@type table<string, fun(sender: string, news: RaidNightLootNews)>
local TAKE = {
  drops = gather,
  roll = function(sender, news)
    Desk.followRoll(sender, news.item, news.name, news.seconds, news.reserved == true, news.allowed)
  end,
  ["end"] = function(_, news)
    Desk.followEnd(news.item, news.winners or {}, news.high or 0, news.tier or "main")
  end,
  cancel = function(_, news)
    Desk.followCancel(news.item)
  end,
}

---@param _ string
---@param prefix string?
---@param message string?
---@param channel string?
---@param sender string?
local function onAddonMessage(_, prefix, message, channel, sender)
  if prefix ~= Sync.LOOT_PREFIX or type(sender) ~= "string" or (channel ~= "RAID" and channel ~= "PARTY") then
    return
  end
  if Text.sameName(sender, Api.playerName() or "") or (Sync.rankIn(Api.members(), sender) or 0) < 1 then
    return -- only the group's leader and assistants are listened to, and never this player's own echo
  end
  local news = Sync.readLootLine(message)
  if news then
    TAKE[news.kind](sender, news)
  end
end

-- Starts telling and listening. Sync.init calls this.
function SyncLoot.init()
  Api.registerPrefix(Sync.LOOT_PREFIX)
  Events.on("CHAT_MSG_ADDON", onAddonMessage)
  Events.subscribe("drops", onDrops)
  Events.subscribe("roll", onRoll)
end
