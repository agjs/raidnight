local _, ns = ...
---@alias RaidNightShape table<string, "number"|"string"|"table">

---@class CoreStore
---@field SHAPES table<string, RaidNightShape>
local Store = ns.module("Core.Store")

-- The type every field of a saved entry must have. An entry that does not fit is dropped.
Store.SHAPES = {
  session = {
    start = "number",
    last = "number",
    people = "table",
    order = "table",
    pulls = "table",
    checks = "table",
    loot = "table",
  },
  person = { name = "string", first = "number", last = "number" },
  pull = { e = "number", name = "string", t = "number", present = "table", dead = "table" },
  check = { t = "number", rows = "table" },
  loot = { i = "number", name = "string", t = "number", to = "string" },
  desk = { drops = "table", results = "table" },
  drop = { id = "number", link = "string", name = "string" },
  result = { winners = "table", rolls = "table", high = "number", t = "number" },
}
