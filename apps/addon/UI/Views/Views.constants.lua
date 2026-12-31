-- The window's tabs, in the order they are drawn: each id names the view that fills it. And what a click can ask for.
local _, ns = ...
---@alias RaidNightTab "raid"|"loot"|"report"|"test"
---@alias RaidNightActionType
---| "import"
---| "export"
---| "share"
---| "invite"
---| "skip"
---| "unskip"
---| "say"
---| "sort"
---| "roll"
---| "finishRoll"
---| "give"
---| "handOut"
---| "finish"
---| "test"
---| "tour"

-- What a click on a button asks for. The subclasses carry what their action needs.
---@class RaidNightAction
---@field type RaidNightActionType

---@class RaidNightInviteAction: RaidNightAction
---@field names string[]

-- "skip" stops inviting one player, "unskip" invites them again.
---@class RaidNightNameAction: RaidNightAction
---@field name string

---@class RaidNightSayAction: RaidNightAction
---@field text string

---@class RaidNightSortAction: RaidNightAction
---@field boss number

---@class RaidNightItemAction: RaidNightAction
---@field item number

---@class RaidNightTestAction: RaidNightAction
---@field step RaidNightTestStep

---@alias RaidNightTourMove "start"|"next"|"explore"|"restart"|"leave"
---@class RaidNightTourAction: RaidNightAction
---@field move RaidNightTourMove

-- Everything a view gets (UI.Window.Context reads it).
---@class RaidNightViewContext
---@field plan RaidNightPlan?
---@field index RaidNightPlanIndex?
---@field from string?
---@field members RaidNightMember[]
---@field inGroup boolean
---@field inRaid boolean?
---@field sorting boolean?
---@field canLead boolean
---@field skipped table<string, true>? the players the leader no longer invites, by full name
---@field canGive boolean
---@field handOut "offer"|"running"|"always"|nil handing out the open loot as master looter (Desk.autoState)
---@field session RaidNightSession? the record of tonight
---@field earlier RaidNightSession? the last record, when it is from another night
---@field recording boolean?
---@field drops RaidNightDrop[]
---@field roll RaidNightRoll?
---@field results table<integer, RaidNightDeskResult>
---@field info fun(itemId: number): RaidNightDeskInfo
---@field receiver fun(itemId: number): string?
---@field version string
---@field testing boolean? test mode is on
---@field test RaidNightTestStatus? what the Test tab shows
---@field tour RaidNightTourGuide? where the tour of test mode stands

-- The context once a plan is known to be loaded.
---@class RaidNightPlanContext: RaidNightViewContext
---@field plan RaidNightPlan
---@field index RaidNightPlanIndex

---@class RaidNightTabSpec
---@field id RaidNightTab
---@field label string
---@field testOnly boolean? shown only while a player explores test mode freely

---@class UIViews
---@field TABS RaidNightTabSpec[]
---@field MAX_NAMES integer
local Views = ns.module("UI.Views")

Views.TABS = {
  { id = "raid", label = "Raid" },
  { id = "loot", label = "Loot" },
  { id = "report", label = "Report" },
  { id = "test", label = "Test", testOnly = true },
}
-- Never more names in a row than this: the rest are counted.
Views.MAX_NAMES = 3
