local _, ns = ...
---@alias RaidNightSettingKey "announce"|"shareWithRaid"|"position"

---@class RaidNightSettings
---@field announce boolean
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
  shareWithRaid = true, -- send the plan to the raid's addons, so everyone sees the reserves
  position = nil, -- { point, relativePoint, x, y } of the window
}
