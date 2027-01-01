-- The raid's side: asks for the plan, puts its pieces together and takes it into use.
local _, ns = ...
---@class FeaturesSync
local Sync = ns.module("Features.Sync")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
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

---@type RaidNightReceiver
local receiver = Transfer.newReceiver()
---@type number
local lastAskByMe = -math.huge

-- Asks the group for the plan, unless you already hold one from the site.
function Sync.ask()
  if Api.inGroup() and not Current.isMine() then
    lastAskByMe = Api.now()
    Api.sendToGroup(Sync.PREFIX, Sync.ASK)
  end
end

-- A transfer broke: ask for the plan again, but not more than once a minute.
---@param now number
local function askAgain(now)
  if now - lastAskByMe < Sync.ASK_ONCE_PER_SECONDS then
    return
  end
  Scheduler.debounce("ask", Sync.ASK_AGAIN_AFTER_SECONDS, Sync.ask)
end

---@param text string
---@param sender string
local function accept(text, sender)
  local raw = Codec.unpack(text, Api.inflate)
  local plan = raw and Plan.read(raw)
  if not plan then
    return
  end
  -- "site" is the mark of a pasted plan, so nobody by that name sends one
  if sender == "site" or not Sync.takes(Current.plan, plan, Current.isMine()) then
    return
  end
  Current.set(plan, sender)
  Text.say("Raid plan for " .. plan.raid.name .. " received from " .. sender .. ".")
end

-- Takes one piece of a plan from another player.
---@param sender string
---@param message string
---@param now number
function Sync.receivePiece(sender, message, now)
  Transfer.sweep(receiver, now)
  -- A transfer under way was started by a leader or an assistant. The group is looked at only for a first
  -- piece, or a piece that belongs to no transfer, not for every piece of a long plan.
  if not Transfer.receiving(receiver, sender) and (Sync.rankIn(Api.members(), sender) or 0) < 1 then
    return
  end
  local text, problem = Transfer.receive(receiver, sender, message, now)
  if text then
    accept(text, sender)
  elseif problem == "broken" then
    askAgain(now)
  end
end
