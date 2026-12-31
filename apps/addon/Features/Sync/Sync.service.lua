-- Sync: the leader's addon sends the plan to the raid's addons, so every player sees the reserves and their
-- bosses without pasting anything.
--
-- Rules that keep this safe:
--   * a plan is accepted only from the group's leader or an assistant;
--   * what arrives is checked exactly like pasted text (checksum, then every field);
--   * a plan you pasted yourself is never replaced by one that was sent: you paste a newer one yourself;
--   * only a plan that came from the site is sent on, never one that was received.
--
-- Rules that keep it working in a full raid:
--   * pieces go out one after the other, each only after the one before it was accepted, so they arrive in order;
--   * a share that is under way is never restarted: requests that arrive meanwhile are answered once, afterwards;
--   * a player may ask again when a transfer breaks, but each player's requests are counted at most once a minute.
--
-- This file connects the game's events to the sending side (Sync.send) and the receiving side (Sync.receive).
local _, ns = ...
---@class FeaturesSync
local Sync = ns.module("Features.Sync")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")
---@type FeaturesSyncLoot
local SyncLoot = ns.module("Features.Sync.Loot")

---@type boolean
local wasInGroup = false

---@param _ string
---@param prefix string?
---@param message string?
---@param channel string?
---@param sender string?
local function onAddonMessage(_, prefix, message, channel, sender)
  if not Sync.isGroupMessage(prefix, message, channel, sender) then
    return
  end
  ---@cast sender -?
  ---@cast message -?
  if Text.sameName(sender, Api.playerName() or "") then
    return
  end
  local now = Api.now()
  if message == Sync.ASK then
    Sync.onAsk(sender, now)
    return
  end
  Sync.receivePiece(sender, message, now)
end

-- Joining a group: ask its leader for the plan, unless you already hold one from the site.
local function onRoster()
  local inGroup = Api.inGroup()
  if inGroup and not wasInGroup and not Current.isMine() then
    Scheduler.debounce("ask", Sync.ASK_AFTER_JOINING_SECONDS, Sync.ask)
  end
  wasInGroup = inGroup
end

-- Forgets what is under way and which group the player was in: test mode calls this when it swaps the world
-- under the addon, so that nothing of one world is carried on in the other.
function Sync.reset()
  wasInGroup = false
  Scheduler.cancel("ask")
  Sync.stopSharing()
end

function Sync.init()
  SyncLoot.init()
  Api.registerPrefix(Sync.PREFIX)
  Events.on("CHAT_MSG_ADDON", onAddonMessage)
  Events.on("GROUP_ROSTER_UPDATE", onRoster)
  Events.on("PLAYER_ENTERING_WORLD", onRoster)
  -- a plan pasted while leading a group goes out to it
  Events.subscribe("plan", function(_, from)
    if from == "site" then
      Sync.shareSoon()
    end
  end)
end
