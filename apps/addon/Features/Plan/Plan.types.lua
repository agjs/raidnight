-- Plan: the raid as the site planned it (players, who plays each boss, reserves, held items). Pure.
--
-- A plan arrives as text from the raid's page or from the raid leader's addon. Nothing in it is trusted:
-- `Plan.read` checks every field and builds a clean copy, so the rest of the addon never meets a surprise.
--
--   { v = 1, kind = "plan", made = <unix time>,
--     raid = { id, name, key, at = <unix time>, size, community },
--     players = { { id, n = first name, s = surname, c = "WARRIOR", r = "tank", b = true when benched }, ... },
--     bosses = { { p = position, n = name, a = { other names }, ["in"] = { player numbers },
--                  g = { { player numbers of group 1 }, { of group 2 }, ... } or nothing }, ... },
--     reserves = { { i = item id, n = item name, p = { player numbers }, x = { player numbers } or nothing }, ... },
--       `x` names a player of `p` once for every extra reserve they have on the item: p = { 3, 4 }, x = { 4 }
--       is two reserves for player 4. A reader that does not know `x` gives every player one.
--       A reserve and a held item may carry `b`, the position (`p`) of the boss that drops the item.
--     holds = { { i = item id, n = item name, p = player number }, ... },
--     sales = { { i = item id, n = item name, g = price in gold }, ... } }   items the raid sells: no roll

---@class RaidNightPlan
---@field v number
---@field kind "plan"
---@field made number
---@field raid RaidNightPlanRaid
---@field players RaidNightPlanPlayer[]
---@field bosses RaidNightPlanBoss[]
---@field reserves RaidNightPlanReserve[]
---@field holds RaidNightPlanHold[]
---@field sales RaidNightPlanSale[]

---@alias RaidNightRole "tank"|"healer"|"melee"|"ranged"

---@class RaidNightPlanReserve
---@field i integer
---@field n string
---@field p integer[] the players who reserved the item, each once
---@field x integer[]? a player of `p` once for every extra reserve they have on the item
---@field b integer? the position of the boss that drops the item

---@class RaidNightPlanHold
---@field i integer
---@field n string
---@field p integer
---@field b integer? the position of the boss that drops the item

---@class RaidNightPlanSale
---@field i integer
---@field n string
---@field g integer

-- the lookups Plan.index builds for one plan
---@class RaidNightPlanIndex
---@field byFull table<string, integer>
---@field byFirst table<string, integer>
---@field reserves table<integer, RaidNightPlanReserve>
---@field holds table<integer, RaidNightPlanHold>
---@field sales table<integer, RaidNightPlanSale>
---@field bossByName table<string, integer>

-- what the plan says about one item (Plan.item)
---@class RaidNightPlanItem
---@field reserved RaidNightPlanPlayer[] a player with two reserves on the item is in it twice
---@field heldFor RaidNightPlanPlayer?
---@field price integer?

---@class RaidNightPlanRaid
---@field id string
---@field name string
---@field key string?
---@field at number?
---@field size number?
---@field community string?

---@class RaidNightPlanPlayer
---@field id string?
---@field n string
---@field s string?
---@field c string?
---@field r RaidNightRole?
---@field b true?

---@class RaidNightPlanBoss
---@field p number
---@field n string
---@field a string[]
---@field in number[]
---@field g number[][]?
