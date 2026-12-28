-- The window's tabs, in the order they are drawn: each id names the view that fills it.
local _, ns = ...
---@alias RaidNightTab "raid"|"loot"|"report"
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

-- The context once a plan is known to be loaded.
---@class RaidNightPlanContext: RaidNightViewContext
---@field plan RaidNightPlan
---@field index RaidNightPlanIndex

---@class UIViews
---@field TABS { id: RaidNightTab, label: string }[]
local Views = ns.module("UI.Views")

Views.TABS = { { id = "raid", label = "Raid" }, { id = "loot", label = "Loot" }, { id = "report", label = "Report" } }
