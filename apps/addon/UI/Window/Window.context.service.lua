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
---@type FeaturesTestMode
local TestMode = ns.module("Features.TestMode")

---@return RaidNightViewContext
function Context.read()
  local session = Store.lastSession()
  return {
    plan = Current.plan,
    index = Current.index,
    from = Current.from,
    members = Api.members(),
    inGroup = Api.inGroup(),
    inRaid = Api.inRaid(),
    sorting = Groups.running(),
    canLead = Api.canLead(),
    canGive = Api.canGiveLoot(),
    handOut = Desk.autoState(),
    session = session,
    recording = Store.session() ~= nil,
    drops = Desk.waiting(),
    roll = Desk.roll,
    results = Desk.results,
    info = Desk.info,
    receiver = Desk.receiver,
    version = ns.version,
    testing = TestMode.on(),
    test = TestMode.status(),
    tour = TestMode.tour(),
  }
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
