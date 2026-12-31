-- Loot: writes down who got what, from the game's loot messages.
local _, ns = ...
---@class FeaturesRecorder
local Recorder = ns.module("Features.Recorder")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type FeaturesSession
local Session = ns.module("Features.Session")
---@type FeaturesLoot
local Loot = ns.module("Features.Loot")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")

---@type RaidNightLootPatterns
local patterns

-- Prepares the game's loot messages, in the client's language, to be recognized.
function Recorder.prepareLoot()
  patterns = Loot.patterns(Api.chatFormats())
end

-- A loot message worth recording: the player's name, the item's id and its link. Nil for anything else.
---@param text string?
---@return string? name
---@return integer? itemId
---@return string? link
local function readLoot(text)
  local loot = Loot.parseLoot(patterns, text)
  if not loot then
    return nil
  end
  local name = loot.self and Api.playerName() or loot.name
  local itemId = Loot.itemId(loot.link)
  if not name or not itemId then
    return nil
  end
  -- the item's own data may not be loaded yet; the link's color says the quality too
  local quality = Api.itemQuality(loot.link) or Loot.linkQuality(loot.link) or 0
  -- an item the leader gave away by a click on a name is written down whatever it is
  local byClick = ns.module("Features.LootDesk").givenByClick(itemId, name)
  if not byClick and not Recorder.isWorthRecording(Current.index, itemId, quality) then
    return nil
  end
  return name, itemId, loot.link
end

---@param name string
---@param itemId integer
---@param link string
local function record(name, itemId, link)
  local session = Recorder.session(true)
  local now = Api.now()
  local how, rolls
  local Desk = ns.module("Features.LootDesk")
  local result = Desk.resultFor(itemId)
  local won = Recorder.wonRoll(result, name)
  if won then
    how, rolls = result.how, result.rolls
  elseif Desk.givenByClick(itemId, name) then
    how = "given"
  else
    how = Recorder.howLooted(Current.plan, Current.index, itemId, name)
  end
  local itemName = Loot.itemName(link) or ("Item " .. itemId)
  Session.award(session, itemId, itemName, name, how, rolls, Recorder.lastKill(session, now), now)
  Events.emit("session")
  if won then
    Desk.consume(itemId) -- the roll is used up: a second copy is rolled for again
  end
end

---@param _ string
---@param text string?
function Recorder.onLootMessage(_, text)
  if not Recorder.shouldRecord() then
    return
  end
  local name, itemId, link = readLoot(text)
  if name then
    ---@cast itemId -?
    ---@cast link -?
    record(name, itemId, link)
  end
end
