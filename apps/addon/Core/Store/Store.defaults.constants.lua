local _, ns = ...
---@alias RaidNightSettingKey "announce"|"autoLoot"|"shareWithRaid"|"position"

---@class RaidNightSettings
---@field announce boolean
---@field autoLoot boolean
---@field shareWithRaid boolean
---@field position table?

---@class RaidNightSavedDrop
---@field id integer
---@field link string
---@field name string

---@class RaidNightSavedResult
---@field winners table
---@field rolls table
---@field high number
---@field t number

---@class RaidNightSavedDesk
---@field drops RaidNightSavedDrop[]
---@field results table<integer, RaidNightSavedResult>
---@field at number? when the drops were read from a loot window
---@field source string? the corpse the drops came from, when the game last said
---@field byHand table<integer, true> items of that corpse the desk no longer gives or rolls for by itself

---@class RaidNightSaved
---@field schema integer
---@field settings RaidNightSettings
---@field plan RaidNightPlan?
---@field planFrom string?
---@field sessions RaidNightSession[]
---@field desk RaidNightSavedDesk

---@class CoreStore
---@field SCHEMA integer
---@field MAX_SESSIONS integer
---@field DEFAULTS RaidNightSettings
---@field db RaidNightSaved set by Store.load
---@field readOnly boolean?
local Store = ns.module("Core.Store")

Store.SCHEMA = 1
Store.MAX_SESSIONS = 6

Store.DEFAULTS = {
  announce = true, -- say rolls and winners in raid chat
  autoLoot = false, -- as master looter: hand out every loot without the click on "Hand out this loot"
  shareWithRaid = true, -- send the plan to the raid's addons, so everyone sees the reserves
  position = nil, -- { point, relativePoint, x, y } of the window
}
