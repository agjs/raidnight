-- The leader's side: sends the plan to the group, piece by piece, and answers those who ask for it.
---@class RaidNightShare
---@field messages string[]
---@field next integer
---@field retries integer

local _, ns = ...
---@class FeaturesSync
local Sync = ns.module("Features.Sync")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type CoreText
local Text = ns.module("Core.Text")
---@type CoreCodec
local Codec = ns.module("Core.Codec")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")
---@type FeaturesSyncTransfer
local Transfer = ns.module("Features.Sync.Transfer")

---@type RaidNightShare?
local sending -- { messages, next, retries } while a share is under way
---@type boolean
local askedMeanwhile = false
---@type number
local lastShare = 0
---@type table<string, number>
local lastAskBy = {} -- [folded sender name] = time of their last counted request

---@return boolean
local function canShare()
  return Store.setting("shareWithRaid") and Current.isMine() and Api.inGroup() and Api.canLead()
end

---@param completed boolean
local function finished(completed)
  sending = nil
  lastShare = Api.now()
  if completed and askedMeanwhile then
    askedMeanwhile = false
    Sync.shareSoon()
  end
end

---@type fun()
local pump

-- A piece was accepted. True when the next one may go out at once.
---@return boolean
local function pieceSent()
  ---@cast sending -?
  local piece = sending.next
  sending.retries = 0
  sending.next = piece + 1
  if sending.next > #sending.messages then
    finished(true)
    return false
  end
  local gap = Transfer.gap(piece)
  if gap > 0 then
    Scheduler.after(gap, pump)
    return false
  end
  return true
end

-- The game refused a piece: the same one again later. Nothing after it is sent first, so the order holds.
local function pieceRefused()
  ---@cast sending -?
  sending.retries = sending.retries + 1
  if sending.retries > Sync.MAX_RETRIES then
    return finished(false)
  end
  Scheduler.after(Sync.RETRY_SECONDS, pump)
end

-- Sends pieces until one has to wait: for the pace the game allows, or because the game refused it.
function pump()
  while sending do
    if not (Api.inGroup() and Current.isMine()) then
      return finished(false) -- left the group, or the plan was cleared, mid-share
    end
    if not Api.sendToGroup(Sync.PREFIX, sending.messages[sending.next]) then
      return pieceRefused()
    end
    if not pieceSent() then
      return
    end
  end
end

-- True while a share is on its way.
---@return boolean
function Sync.isSharing()
  return sending ~= nil
end

-- Drops a share that is under way or waiting to start. The pieces not yet sent are never sent.
function Sync.stopSharing()
  sending = nil
  askedMeanwhile = false
  lastShare = 0
  Scheduler.cancel("share")
end

---@return string?
local function whyNotShare()
  if not Current.isMine() then
    return "There is no plan from the site to share. Paste one first."
  end
  if not Api.inGroup() then
    return "You are not in a group."
  end
  if not Api.canLead() then
    return "Only the raid leader or an assistant shares the plan."
  end
  if sending then
    return "The plan is already on its way to the raid."
  end
  return nil
end

-- The plan in use as numbered addon messages, or nil when it is too large.
---@return string[]?
local function planMessages()
  local text = Codec.pack(Plan.forSharing(Current.plan), Api.deflateWorks() and Api.deflate or nil)
  local id = string.format("%x", math.random(0x1000, 0xffff))
  return text and Transfer.split(text, id)
end

-- Sends the plan to the group now. Returns true, or false and a sentence to show.
---@return boolean, string?
function Sync.share()
  local problem = whyNotShare()
  if problem then
    return false, problem
  end
  local messages = planMessages()
  if not messages then
    return false, "The plan is too large to share."
  end
  sending = { messages = messages, next = 1, retries = 0 }
  askedMeanwhile = false
  pump()
  return true
end

local function shareIfStillAllowed()
  if canShare() and not sending then
    Sync.share()
  end
end

-- Shares soon, once, however many players asked; and not again right after a share.
function Sync.shareSoon()
  if not canShare() then
    return
  end
  if sending then
    askedMeanwhile = true
    return
  end
  Scheduler.debounce("share", Sync.shareWait(Api.now(), lastShare), shareIfStillAllowed)
end

-- Counts a player's request at most once a minute, and only from someone in the group.
---@param sender string
---@param now number
function Sync.onAsk(sender, now)
  local key = Text.fold(sender)
  if Sync.askedRecently(lastAskBy, key, now) then
    return
  end
  if not Sync.rankIn(Api.members(), sender) then
    return
  end
  Sync.forgetOldAsks(lastAskBy, now)
  lastAskBy[key] = now
  Sync.shareSoon()
end
