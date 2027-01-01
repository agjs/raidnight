-- What the window reads from the rest of the addon: everything the views need, and the report to copy.
local _, ns = ...
---@class UIWindow
local Window = ns.module("UI.Window")
---@class UIWindowContext
local Context = ns.module("UI.Window.Context")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type CoreCodec
local Codec = ns.module("Core.Codec")
---@type FeaturesReport
local Report = ns.module("Features.Report")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")
---@type FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@type FeaturesGroups
local Groups = ns.module("Features.Groups")
---@type FeaturesRecorder
local Recorder = ns.module("Features.Recorder")
---@type FeaturesTestMode
local TestMode = ns.module("Features.TestMode")
---@type UIViews
local Views = ns.module("UI.Views")
---@type FeaturesLoot
local Loot = ns.module("Features.Loot")

---@type table<string, integer> how far each long list is paged, in lines
local paged = {}
---@type integer? the lesser item a raid member is being picked for
local picking
---@type RaidNightRaidPage the open page of the Raid tab
local raidPage = "groups"
---@type { boss: string, at: string? }? the boss picked on its second page, and the one the raid was at then
local pickedBoss

-- How many lines a long list can be paged down at most.
---@param list string
---@return integer
local function lastPage(list)
  if list == "invites" and Current.plan then
    local ctx = {
      plan = Current.plan,
      index = Current.index,
      members = Api.members(),
      me = Api.playerName(),
      skipped = Current.skipped(),
    }
    return math.max(0, #Views.lineup(ctx --[[@as RaidNightViewContext]]).wanted - Views.INVITE_ROWS)
  elseif list == "members" then
    return math.max(0, #Api.members() - Views.MEMBER_ROWS)
  end
  return 0
end

-- Opens the list of raid members to give a lesser item to, or with nothing closes it.
---@param itemId integer?
function Context.pick(itemId)
  picking = itemId
  paged.members = 0
end

---@param page RaidNightRaidPage
function Context.openRaidPage(page)
  raidPage = page
end

-- Shows the strategy of a boss until the raid moves on from the one it is at.
---@param boss string
---@param at string?
function Context.pickBoss(boss, at)
  pickedBoss = { boss = boss, at = at }
end

-- Pages a long list by so many lines, never past either end: the mouse wheel over it.
---@param list string
---@param by integer
function Context.page(list, by)
  paged[list] = math.max(0, math.min(lastPage(list), (paged[list] or 0) + by))
end

-- The leader's switches, as the Leader tab shows them.
---@return table<RaidNightSettingKey, boolean>
local function settings()
  local out = {}
  for _, key in ipairs({ "autoLoot", "announce", "rollWarning" }) do
    out[key] = Store.setting(key) == true
  end
  return out
end

-- The last record, as tonight's or as an earlier night's: one from another raid than the plan's, or one nothing
-- was added to for hours, is not tonight's. The views show tonight's; an earlier one is only there to copy.
---@return RaidNightSession? tonight
---@return RaidNightSession? earlier
function Context.sessions()
  local session = Store.lastSession()
  if session and Recorder.isFromAnotherNight(session, Current.plan, Api.now()) then
    return nil, session
  end
  return session, nil
end

-- Adds what the player opened on the Raid tab.
---@param ctx RaidNightViewContext
---@return RaidNightViewContext
local function withRaidPage(ctx)
  ctx.raidPage, ctx.pickedBoss = raidPage, pickedBoss
  return ctx
end

---@return RaidNightViewContext
function Context.read()
  local session, earlier = Context.sessions()
  local _, _, pastedAt = Store.plan()
  return withRaidPage({
    me = Api.playerName(),
    now = Api.now(),
    rollSeconds = Loot.ROLL_SECONDS,
    lootOpen = Desk.lootIsOpen(),
    lesser = Desk.lesser(),
    lesserMode = Desk.lesserMode(),
    picking = picking,
    blocked = Desk.whyNotGive,
    paged = paged,
    settings = settings(),
    pastedAt = pastedAt and Api.clock(pastedAt) or nil,
    plan = Current.plan,
    index = Current.index,
    from = Current.from,
    members = Api.members(),
    inGroup = Api.inGroup(),
    inRaid = Api.inRaid(),
    sorting = Groups.running(),
    canLead = Api.canLead(),
    skipped = Current.skipped(),
    canGive = Api.canGiveLoot(),
    handOut = Desk.autoState(),
    session = session,
    earlier = earlier,
    recording = session ~= nil and Store.session() == session,
    drops = Desk.waiting(),
    roll = Desk.roll,
    results = Desk.results,
    info = Desk.info,
    receiver = Desk.receiver,
    version = ns.version,
    testing = TestMode.on(),
    test = TestMode.status(),
    tour = TestMode.tour(),
  })
end

-- The report of the last session, as text. Returns nil and a sentence when there is nothing to send.
---@return string? text
---@return string? err
function Window.reportText()
  local session = Store.lastSession()
  if not session then
    return nil, "Nothing has been recorded yet."
  end
  local plan, index = Current.plan, Current.index
  if plan and session.raid ~= plan.raid.id then
    plan, index = nil, nil -- the loaded plan is for another raid
  end
  -- the saved record was checked when it was loaded; if building the report still fails, say so instead of
  -- raising an error from a click
  local ok, report = pcall(Report.build, session, plan, index, ns.version)
  if not ok then
    return nil, "The record of this raid night is damaged and cannot be made into a report."
  end
  return Codec.pack(report, Api.deflateWorks() and Api.deflate or nil)
end
