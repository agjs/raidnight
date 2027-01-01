-- Session: the record of one raid night as the addon saw it. Pure: every function takes the session and the facts,
-- and changes only the session. The game is read elsewhere (Services/Api) and passed in.
--
--   { v = 1, raid = <raid id or nil>, start, last,
--     people = { [key] = { name, class, first, last } }, order = { key, ... },
--     pulls = { { e = encounter id, name, t = start, d = seconds, kill, present = { key, ... }, dead = { key, ... },
--                 dmg = { [key] = amount }, heal = {...}, taken = {...},
--                 died = { [key] = how often they died }, left out when deaths could not be counted }, ... },
--     checks = { { t, rows = { { key, flask = bool, food = bool }, ... } }, ... },
--     loot = { { i = item id, name, t, to = key, how, e = encounter id, rolls = { { key, roll }, ... } }, ... } }
--
-- Every list has a limit, so a session left running for a week cannot grow without end.

---@class RaidNightSession
---@field v number
---@field raid string?
---@field start number
---@field last number
---@field people table<string, RaidNightPerson>
---@field order string[]
---@field pulls RaidNightPull[]
---@field checks RaidNightCheck[]
---@field loot RaidNightAward[]

---@class RaidNightPerson
---@field name string
---@field class string?
---@field first number
---@field last number

---@class RaidNightPull
---@field e number
---@field name string
---@field t number
---@field d number?
---@field kill boolean?
---@field present string[]
---@field dead string[]
---@field dmg table<string, number>?
---@field heal table<string, number>?
---@field taken table<string, number>?
---@field died table<string, number>? how often each person died; nil when that is not known
---@field diedUnsure boolean? only while the pull is open: a death may have been missed

---@class RaidNightAward
---@field i number
---@field name string
---@field t number
---@field to string
---@field how RaidNightHow
---@field e number?
---@field rolls RaidNightRollRow[]?

---@alias RaidNightHow "reserve"|"roll"|"held"|"given"|"looted"

-- { name or key, roll, tier }
---@class RaidNightRollRow
---@field [1] string
---@field [2] number
---@field [3] RaidNightRollTier? "off" for an off-spec roll (/roll 99); a row saved by an older version has none

-- { name, amount }
---@class RaidNightMeterRow
---@field [1] string
---@field [2] number

---@alias RaidNightMeterTotals table<RaidNightMeterKind, RaidNightMeterRow[]>

---@class RaidNightCheck
---@field t number
---@field rows RaidNightCheckRow[]

---@class RaidNightCheckRow
---@field [1] string person key
---@field flask boolean
---@field food boolean

-- one member's preparation at a ready check
---@class RaidNightPrepRow
---@field name string
---@field class string?
---@field flask boolean
---@field food boolean
