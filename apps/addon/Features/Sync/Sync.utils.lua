-- The decisions of sharing the plan. Pure.
local _, ns = ...
---@class FeaturesSync
local Sync = ns.module("Features.Sync")
---@type CoreText
local Text = ns.module("Core.Text")

-- True for an addon message of ours, sent to the group, from a sender that can be read.
---@param prefix string?
---@param message string?
---@param channel string?
---@param sender string?
---@return boolean
function Sync.isGroupMessage(prefix, message, channel, sender)
  if prefix ~= Sync.PREFIX or type(message) ~= "string" or type(sender) ~= "string" then
    return false
  end
  return channel == "RAID" or channel == "PARTY"
end

-- The sender's rank among the group's members, or nil when they are not in the group.
---@param members RaidNightMember[]
---@param sender string
---@return integer?
function Sync.rankIn(members, sender)
  for i = 1, #members do
    if Text.sameName(members[i].name, sender) then
      return members[i].rank
    end
  end
  return nil
end

-- Whether an arriving plan takes the place of the one in use. `mine` is the plan in use, or nil.
-- `pasted` says that this player pasted it. A pasted plan is never replaced by one that was sent: what the sender
-- calls newer is only a number inside the text they sent, and the loot desk hands items out by the pasted plan.
---@param mine RaidNightPlan?
---@param plan RaidNightPlan
---@param pasted boolean
---@return boolean
function Sync.takes(mine, plan, pasted)
  if not mine then
    return true
  end
  if pasted then
    return false
  end
  -- a received plan gives way to another raid's, and to a newer one for its own raid
  return mine.raid.id ~= plan.raid.id or plan.made > mine.made
end

-- Seconds to wait before a share that was asked for: not again right after the last one.
---@param now number
---@param lastShare number
---@return number
function Sync.shareWait(now, lastShare)
  return math.max(Sync.SHARE_SOON_SECONDS, Sync.MIN_SECONDS_BETWEEN_SHARES - (now - lastShare))
end

-- `lastAskBy` is [folded sender name] = time of their last counted request.
---@param lastAskBy table<string, number>
---@param key string
---@param now number
---@return boolean
function Sync.askedRecently(lastAskBy, key, now)
  return now - (lastAskBy[key] or -math.huge) < Sync.ASK_ONCE_PER_SECONDS
end

-- Forgets players whose last request is old, so this table stays the size of the raid.
---@param lastAskBy table<string, number>
---@param now number
function Sync.forgetOldAsks(lastAskBy, now)
  for name, at in pairs(lastAskBy) do
    if now - at > Sync.ASK_ONCE_PER_SECONDS then
      lastAskBy[name] = nil
    end
  end
end
