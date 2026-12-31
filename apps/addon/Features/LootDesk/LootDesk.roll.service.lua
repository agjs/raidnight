-- LootDesk: running one roll at a time, from the announcement to the result.
local _, ns = ...
---@class FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@class FeaturesLootDeskRoll
local Rolls = ns.module("Features.LootDesk.roll")
---@type FeaturesLootDeskDrops
local Drops = ns.module("Features.LootDesk.drops")
---@type FeaturesLootDeskRules
local Rules = ns.module("Features.LootDesk.rules")
---@type FeaturesLootDeskCorpse
local Corpse = ns.module("Features.LootDesk.corpse")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type FeaturesLoot
local Loot = ns.module("Features.Loot")

---@type RaidNightLootPatterns
local patterns
---@type integer
local rollToken = 0
---@type table<integer, RaidNightLootStamp> the loot each item's roll was started on
local startedOn = {}
-- The loot each finished roll was made on. Kept in memory only, by the result itself: a result read back from the
-- saved data has none, and so is never handed out without the leader's click.
---@type table<RaidNightRollResult, RaidNightLootStamp>
local rolledOn = setmetatable({}, { __mode = "k" })

---@param text string
local function announce(text)
  if Store.setting("announce") then
    Api.sayToGroup(text)
  end
end

-- The line that starts a roll: as a raid warning when the player wants that, else like every other line. A desk
-- told to stay quiet says neither.
---@param text string
local function announceStart(text)
  if Store.setting("announce") and Store.setting("rollWarning") then
    Api.warnGroup(text)
  else
    announce(text)
  end
end

---@type fun()
local finish

---@param roll RaidNightRoll
---@param link string
---@param rerolls integer
local function begin(roll, link, rerolls)
  Desk.roll = roll
  roll.link = link
  roll.rerolls = rerolls
  roll.ends = Api.now() + Loot.ROLL_SECONDS
  rollToken = rollToken + 1
  local token = rollToken
  Scheduler.after(Loot.ROLL_SECONDS, function()
    if rollToken == token then
      finish()
    end
  end)
  Events.emit("roll", "start", roll) -- the raid's addons are told, so every player sees the roll
  Events.emit("loot")
end

function finish()
  local roll = Desk.roll
  if not roll or roll.following then
    return -- a roll this player only watches ends when its leader says so
  end
  local result = Loot.finishRoll(roll)
  announce(Loot.announceResult(roll.link, result))
  if Rules.rollsAgain(result, roll.rerolls, Desk.MAX_REROLLS) then
    begin(Loot.rerollTie(roll, Api.now()), roll.link, roll.rerolls + 1)
    return
  end
  local kept = { winners = result.winners, high = result.high, tier = result.tier, rolls = roll.rolls }
  kept.how, kept.t = Loot.how(roll), Api.now()
  Desk.results[roll.i] = kept
  rolledOn[kept] = startedOn[roll.i]
  Desk.roll = nil
  Events.emit("roll", "end", roll, kept)
  Events.emit("loot")
end

-- The loot a finished roll was started on, or nil when this session did not see it start.
---@param result RaidNightRollResult
---@return RaidNightLootStamp?
function Desk.rolledOn(result)
  return rolledOn[result]
end

-- Starts a roll for a dropped item. Returns true, or false and a sentence to show.
---@param itemId integer
---@return boolean, string?
function Desk.start(itemId)
  if not Api.canLead() then
    return false, "Only the raid leader or an assistant starts a roll."
  end
  if Desk.roll then
    return false, "A roll for " .. Desk.roll.name .. " is still going."
  end
  local drop = Drops.find(Desk.drops, itemId)
  if not drop then
    return false, "That item is not in the last loot."
  end
  local info = Desk.info(itemId)
  local why = Rules.refusal(drop, info)
  if why then
    return false, why
  end
  announceStart(Loot.announceStart(drop.link, info.reserved))
  startedOn[itemId] = Corpse.stamp()
  begin(Loot.newRoll(itemId, drop.name, info.reserved, Api.now()), drop.link, 0)
  return true
end

-- Ends the roll now instead of waiting for the timer: the leader clicked, or everyone who may roll has rolled.
function Desk.finishNow()
  if Desk.roll and not Desk.roll.following then
    rollToken = rollToken + 1
    finish()
  end
end

-- The name a roll is counted under, or nil when it does not count. When anyone may roll, anyone means the group:
-- a player standing nearby is not in it, and neither is a name that fits two of its members.
---@param roll RaidNightRoll
---@param name string
---@return string?
local function rollerName(roll, name)
  if roll.allowed then
    return name
  end
  return Rules.memberNamed(Api.members(), name)
end

-- Drops the roll that is going on, without a result and without a word.
function Rolls.cancel()
  rollToken = rollToken + 1
  Desk.roll = nil
end

-- The leader calls the roll off: nobody wins, and the item can be rolled for again. Returns true, or false and a
-- sentence to show.
---@return boolean, string?
function Desk.cancelRoll()
  local roll = Desk.roll
  if not roll or roll.following then
    return false, "No roll of yours is going."
  end
  announce("The roll for " .. tostring(roll.link) .. " is cancelled.")
  Rolls.cancel()
  Events.emit("roll", "cancel", roll)
  Events.emit("loot")
  return true
end

---@param _ string
---@param text string?
local function onSystemMessage(_, text)
  local roll = Desk.roll
  if not roll then
    return
  end
  local parsed = Loot.parseRoll(patterns, text)
  if not parsed then
    return
  end
  local name = rollerName(roll, parsed.name)
  if not name then
    Loot.noteRefused(roll, parsed.name, parsed.roll, parsed.low, parsed.high, "not-allowed") -- not one of the group
    return
  end
  local counted = Loot.addRoll(roll, name, parsed.roll, parsed.low, parsed.high)
  if counted and Loot.isComplete(roll) and not roll.following then
    Desk.finishNow()
  else
    Events.emit("loot") -- a roll that does not count is shown too, as not counted
  end
end

-- Starts listening for the raid's rolls.
function Rolls.init()
  patterns = Loot.patterns(Api.chatFormats())
  Events.on("CHAT_MSG_SYSTEM", onSystemMessage)
end
