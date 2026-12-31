local _, ns = ...
---@alias RaidNightSettingKey "announce"|"autoLoot"|"shareWithRaid"|"position"|"rollWarning"|"minimap"|"lesser"

---@class RaidNightSettings
---@field announce boolean
---@field autoLoot boolean
---@field shareWithRaid boolean
---@field position table?
---@field rollWarning boolean
---@field minimap number
---@field lesser string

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

-- The players the leader no longer invites tonight. It belongs to one raid's plan: a plan for another raid
-- starts an empty one.
---@class RaidNightSavedSkips
---@field raid string? the raid whose plan the names were skipped in
---@field names table<string, true> full names

---@class RaidNightSaved
---@field schema integer
---@field settings RaidNightSettings
---@field plan RaidNightPlan?
---@field planFrom string?
---@field planAt number? when the plan was taken into use
---@field sessions RaidNightSession[]
---@field desk RaidNightSavedDesk
---@field skips RaidNightSavedSkips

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
  rollWarning = true, -- the line that starts a roll goes out as a raid warning, when the player may send one
  lesser = "ask", -- uncommon and rare items nobody reserved: "ask" lists them, "me" gives them to you, "roll" rolls
  minimap = 215, -- where the button sits on the minimap's rim, in degrees: 0 is to the right, 90 is up
}
