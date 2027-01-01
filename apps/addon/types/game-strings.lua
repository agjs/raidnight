---@meta
-- The client's own message formats (its localised strings). Not in the API export, so declared here by hand.
-- Api/chat reads them with a fallback to English, so these are text, never nil in practice.

---@type string
RANDOM_ROLL_RESULT = nil
---@type string
LOOT_ITEM_MULTIPLE = nil
---@type string
LOOT_ITEM = nil
---@type string
LOOT_ITEM_SELF_MULTIPLE = nil
---@type string
LOOT_ITEM_SELF = nil
---@type string
LOOT_ITEM_PUSHED_SELF_MULTIPLE = nil
---@type string
LOOT_ITEM_PUSHED_SELF = nil

-- The client's table of class colours, by class token. Not in the API export either: Api.classColor asks
-- C_ClassColor first and reads this only when that is missing.
---@type table<string, { r: number, g: number, b: number }>?
RAID_CLASS_COLORS = nil

-- The first line of the game's tooltip, which is named after the tooltip and not in the client's export.
---@type table?
GameTooltipTextLeft1 = nil
