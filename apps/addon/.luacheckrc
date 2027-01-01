std = "lua51"
-- Strict on purpose: a limit is changed by changing the code, never by relaxing it here.
max_line_length = 120
max_code_line_length = 120
max_string_line_length = 120
max_comment_line_length = 120
max_cyclomatic_complexity = 10
inline = false -- no `luacheck: ignore` comments: a finding is fixed, not hidden
unused_args = true
unused_secondaries = true
redefined = true
self = true
-- generated client lists, and the checker's fixture trees (deliberately broken Lua is not linted)
exclude_files = { "tools/forever-*.lua", "tools/lintmeta/tests/fixtures/**" }

-- Globals the addon defines: its saved data and its slash command.
globals = { "RaidNightDB", "SLASH_RAIDNIGHT1", "SLASH_RAIDNIGHT2", "SlashCmdList" }

-- No game globals by default. A file may use the game only when it is listed below, so the rule "one file talks
-- to the game" is checked by the linter, not by good intentions.
read_globals = {}

local GAME = {
  -- Services/Api/*: every game function the addon calls
  "C_ChatInfo", "C_ClassColor", "C_DamageMeter", "C_EncodingUtil", "C_Item", "C_PartyInfo", "C_Secrets", "C_Spell", "C_UnitAuras", "Enum", "GameTooltip", "GameTooltipTextLeft1",
  "GameTooltip_AddNormalLine", "GetLootSlotInfo", "GetLootSlotLink", "GetLootSourceInfo", "GetMasterLootCandidate", "GetNumGroupMembers", "GetNumLootItems",
  "GetRaidRosterInfo", "GetServerTime", "GiveMasterLoot", "InCombatLockdown", "IsInGroup", "IsInInstance", "IsInRaid",
  "IsMasterLooter", "SetRaidSubgroup", "SwapRaidSubgroup",
  "SendChatMessage", "TooltipDataProcessor", "UnitClass", "UnitExists", "UnitIsConnected", "UnitIsDeadOrGhost",
  "UnitIsFeignDeath", "UnitIsGroupAssistant", "UnitIsGroupLeader", "UnitName", "UnitTokenFromGUID", "geterrorhandler", "issecretvalue", "time", "RANDOM_ROLL_RESULT", "RAID_CLASS_COLORS",
  "LOOT_ITEM_MULTIPLE", "LOOT_ITEM", "LOOT_ITEM_SELF_MULTIPLE", "LOOT_ITEM_SELF", "LOOT_ITEM_PUSHED_SELF_MULTIPLE",
  "LOOT_ITEM_PUSHED_SELF", "CreateColor", "GetCursorPosition", "GetPhysicalScreenSize", "Minimap", "STANDARD_TEXT_FONT", "RandomRoll", "date",
}

-- The plumbing files that may touch the game directly, each for its own job.
files["Services/Api/*.lua"] ={ read_globals = GAME }
files["Core/Events/Events.service.lua"] = { read_globals = { "CreateFrame", "geterrorhandler", "issecretvalue" } }
files["Core/Scheduler/Scheduler.service.lua"] = { read_globals = { "C_Timer" } }
files["UI/Window/*.ui.lua"] = { read_globals = { "CreateFrame", "UIParent", "UISpecialFrames", "tinsert" } }
files["UI/Minimap/*.ui.lua"] = { read_globals = { "CreateFrame" } }
files["Init.lua"] = { read_globals = { "geterrorhandler" } }

local TEST = { "describe", "it", "expect", "loadAddon", "GameTooltip", "UIParent", "CreateFrame" }
files["**/*.test.lua"] = {
  globals = {
    "RaidNightDB", "RaidNightWindow", "RaidNightMinimapButton", "SLASH_RAIDNIGHT2", "SlashCmdList", "Minimap", "CreateColor",
  },
  read_globals = TEST,
}
files["tools/*.lua"] = { std = "luajit", globals = { "describe", "it", "expect", "loadAddon", "RaidNightDB" } }
