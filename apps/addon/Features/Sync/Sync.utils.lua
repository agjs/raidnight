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
-- `pasted` says that this player pasted it.
---@param mine RaidNightPlan?
---@param plan RaidNightPlan
---@param pasted boolean
---@return boolean
function Sync.takes(mine, plan, pasted)
  if not mine then
    return true
  end
  local sameRaid = mine.raid.id == plan.raid.id
  if sameRaid and plan.made <= mine.made then
    return false -- nothing new
  end
  -- a plan you pasted yourself is not replaced by another raid's
  return sameRaid or not pasted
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
