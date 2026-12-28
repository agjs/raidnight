-- The window's tabs, in the order they are drawn: each id names the view that fills it.
local _, ns = ...
---@alias RaidNightTab "raid"|"loot"|"report"|"test"
---@alias RaidNightRowKind "heading"|"line"|"note"|"action"|"gap"
---@alias RaidNightActionType
---| "import"
---| "export"
---| "share"
---| "invite"
---| "say"
---| "sort"
---| "roll"
---| "finishRoll"
---| "give"
---| "handOut"
---| "finish"
---| "test"

-- What a click on an action row asks for. The subclasses carry what their action needs.
---@class RaidNightAction
---@field type RaidNightActionType

---@class RaidNightInviteAction: RaidNightAction
---@field names string[]

---@class RaidNightSayAction: RaidNightAction
---@field text string

---@class RaidNightSortAction: RaidNightAction
---@field boss number

---@class RaidNightItemAction: RaidNightAction
---@field item number

---@class RaidNightTestAction: RaidNightAction
---@field step RaidNightTestStep

---@class RaidNightRow
---@field kind RaidNightRowKind
---@field text string?
---@field right string?
---@field action RaidNightAction? may be one of the subclasses above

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
---@field canGive boolean
---@field handOut "offer"|"running"|"always"|nil handing out the open loot as master looter (Desk.autoState)
---@field session RaidNightSession?
---@field recording boolean?
---@field drops RaidNightDrop[]
---@field roll RaidNightRoll?
---@field results table<integer, RaidNightDeskResult>
---@field info fun(itemId: number): RaidNightDeskInfo
---@field receiver fun(itemId: number): string?
---@field version string
---@field testing boolean? test mode is on
---@field test RaidNightTestStatus? what the Test tab shows

-- The context once a plan is known to be loaded.
---@class RaidNightPlanContext: RaidNightViewContext
---@field plan RaidNightPlan
---@field index RaidNightPlanIndex

---@class RaidNightTabSpec
---@field id RaidNightTab
---@field label string
---@field testOnly boolean? shown only while test mode is on

---@class UIViews
---@field TABS RaidNightTabSpec[]
---@field TEST_BANNER string
local Views = ns.module("UI.Views")

Views.TABS = {
  { id = "raid", label = "Raid" },
  { id = "loot", label = "Loot" },
  { id = "report", label = "Report" },
  { id = "test", label = "Test", testOnly = true },
}
-- The first row of every tab while test mode is on.
Views.TEST_BANNER = "Test mode: nothing here is real"
