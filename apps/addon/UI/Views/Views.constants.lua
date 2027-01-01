-- The window's tabs, in the order they are drawn: each id names the view that fills it. And what a click can ask for.
local _, ns = ...
---@alias RaidNightTab "raid"|"invites"|"loot"|"report"|"leader"|"test"
---@alias RaidNightActionType
---| "import"
---| "export"
---| "share"
---| "invite"
---| "inviteOne"
---| "skip"
---| "unskip"
---| "page"
---| "setting"
---| "cancelRoll"
---| "rollMine"
---| "pick"
---| "giveTo"
---| "giveAllToMe"
---| "say"
---| "sort"
---| "roll"
---| "finishRoll"
---| "give"
---| "handOut"
---| "finish"
---| "test"
---| "tour"
---| "raidPage"
---| "boss"
---| "shareBoss"

-- What a click on a button asks for. The subclasses carry what their action needs.
---@class RaidNightAction
---@field type RaidNightActionType

---@class RaidNightInviteAction: RaidNightAction
---@field names string[]

-- "inviteOne" invites one player now, "skip" leaves one out of Invite all, "unskip" takes them back in.
---@class RaidNightNameAction: RaidNightAction
---@field name string

-- Moves a long list by so many lines: the mouse wheel over it.
---@class RaidNightPageAction: RaidNightAction
---@field list string
---@field by integer

-- Turns one of the leader's settings on or off.
---@class RaidNightSettingAction: RaidNightAction
---@field key RaidNightSettingKey
---@field value boolean|string

-- The player's own /roll: 100 for main spec, 99 for off spec.
---@class RaidNightRollMineAction: RaidNightAction
---@field high integer

-- Opens the list of raid members to give a lesser item to (`item`), or closes it (no item).
---@class RaidNightPickAction: RaidNightAction
---@field item integer?

-- Gives an item of the open loot to a raid member, or with no name to the player.
---@class RaidNightGiveToAction: RaidNightAction
---@field item integer
---@field name string?

---@class RaidNightSayAction: RaidNightAction
---@field text string

---@class RaidNightSortAction: RaidNightAction
---@field boss number

---@class RaidNightItemAction: RaidNightAction
---@field item number

---@class RaidNightTestAction: RaidNightAction
---@field step RaidNightTestStep

---@alias RaidNightRaidPage "groups"|"bosses"
---@class RaidNightRaidPageAction: RaidNightAction
---@field page RaidNightRaidPage

-- Opens the strategy of a boss. `at` is the boss the raid was at: once it moves on, so does the page.
---@class RaidNightBossAction: RaidNightAction
---@field boss string
---@field at string?

-- Says the strategy of a boss in the group's chat.
---@class RaidNightShareBossAction: RaidNightAction
---@field boss string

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
---@field me string? the player's own name
---@field paged table<string, integer>? how far each long list is paged, in lines
---@field settings table<RaidNightSettingKey, boolean>? the leader's switches
---@field pastedAt string? the time of day the plan was taken into use
---@field canGive boolean
---@field now number? the time, for how long a roll still runs
---@field rollSeconds number? how long a roll runs
---@field lootOpen boolean? a loot window is open
---@field lesser RaidNightLesserDrop[]? uncommon and rare items of the open loot that nobody reserved
---@field lesserMode "ask"|"me"|"roll"|nil what to do with those
---@field picking integer? the lesser item a raid member is being picked for
---@field blocked (fun(itemId: number): string?)? why an item cannot be handed to its receiver right now
---@field handOut "offer"|"running"|"always"|nil handing out the open loot as master looter (Desk.autoState)
---@field session RaidNightSession? the record of tonight
---@field earlier RaidNightSession? the last record, when it is from another night
---@field recording boolean?
---@field drops RaidNightDrop[]
---@field raidPage RaidNightRaidPage? the open page of the Raid tab
---@field pickedBoss { boss: string, at: string? }? the boss picked on its second page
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
---@field icon string? the picture beside the word (Media/Textures)
---@field leadOnly boolean? only for a leader, an assistant, or a player who is in no group yet
---@field testOnly boolean? shown only while a player explores test mode freely

-- A tab as the window shows it right now.
---@class RaidNightShownTab
---@field id RaidNightTab
---@field label string
---@field icon string?
---@field count integer? the number on its plaque

---@class UIViews
---@field TABS RaidNightTabSpec[]
---@field MAX_NAMES integer
---@field INVITE_ROWS integer
---@field MEMBER_ROWS integer
local Views = ns.module("UI.Views")

Views.TABS = {
  { id = "raid", label = "Raid", icon = "tab-raid" },
  { id = "invites", label = "Invites", icon = "tab-invites", leadOnly = true },
  { id = "loot", label = "Loot", icon = "tab-loot" },
  { id = "report", label = "Report", icon = "tab-report" },
  { id = "leader", label = "Leader", icon = "tab-leader", leadOnly = true },
  { id = "test", label = "Test", testOnly = true },
}
-- So many missing players are listed at once on the Invites tab: the mouse wheel pages through the rest.
Views.INVITE_ROWS = 13
-- The same for the raid members an item can be given to.
Views.MEMBER_ROWS = 7
-- Never more names in a row than this: the rest are counted.
Views.MAX_NAMES = 3
