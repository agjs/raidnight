-- Test mode: its fixed numbers, and the sample raid it uses when no plan is loaded.
local _, ns = ...
---@class FeaturesTestMode
---@field RAID_ID string
---@field MISSING integer
---@field MAX_RAID integer
---@field ENCOUNTER_BASE integer
---@field FREE_ITEM integer
---@field KILL_SECONDS integer
---@field WIPE_SECONDS integer
---@field SAMPLE table
local TestMode = ns.module("Features.TestMode")

-- The raid a test night is recorded for. No raid on the site has this id, so the site refuses a test report as
-- one "for another raid" instead of filling a real raid with pretend attendance and loot.
TestMode.RAID_ID = "00000000-0000-0000-0000-000000000000"
-- How many players of the first boss are not there yet when the test starts.
TestMode.MISSING = 2
TestMode.MAX_RAID = 40
-- Pretend encounter ids start here, and the item nobody reserved gets an id from here on.
TestMode.ENCOUNTER_BASE = 990000
TestMode.FREE_ITEM = 999900
-- How far the pretend clock moves for a fight.
TestMode.KILL_SECONDS = 300
TestMode.WIPE_SECONDS = 150

-- A plan as the site would send it, read through Plan.read like any other. All names are made up.
TestMode.SAMPLE = {
  v = 1,
  kind = "plan",
  made = 0,
  raid = { id = TestMode.RAID_ID, name = "The Sunken Vault (sample)", size = 10 },
  players = {
    { n = "Torvald", s = "Ironbrook", c = "WARRIOR", r = "tank" },
    { n = "Sella", s = "Brightwater", c = "PALADIN", r = "healer" },
    { n = "Maren", s = "Duskwillow", c = "PRIEST", r = "healer" },
    { n = "Corvin", s = "Ashgrove", c = "ROGUE", r = "melee" },
    { n = "Hilde", s = "Stormrest", c = "WARRIOR", r = "melee" },
    { n = "Odo", s = "Fennick", c = "HUNTER", r = "ranged" },
    { n = "Ysolde", s = "Marrow", c = "MAGE", r = "ranged" },
    { n = "Bram", s = "Tallow", c = "WARLOCK", r = "ranged" },
    { n = "Petra", s = "Lindqvist", c = "DRUID", r = "healer" },
    { n = "Garrick", s = "Vole", c = "SHAMAN", r = "melee" },
    { n = "Nessa", s = "Quillfeather", c = "MAGE", r = "ranged", b = true },
    { n = "Dunstan", s = "Hale", c = "ROGUE", r = "melee", b = true },
  },
  bosses = {
    {
      p = 1,
      n = "Warden of the Stair",
      a = {},
      ["in"] = { 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 },
      g = { { 1, 2, 4, 5, 10 }, { 3, 6, 7, 8, 9 } },
    },
    {
      p = 2,
      n = "The Drowned Choir",
      a = {},
      ["in"] = { 1, 2, 3, 4, 6, 7, 8, 9, 11, 12 },
      g = { { 1, 2, 4, 6, 12 }, { 3, 7, 8, 9, 11 } },
    },
    {
      p = 3,
      n = "Keeper Ulmoth",
      a = {},
      ["in"] = { 1, 2, 3, 5, 6, 7, 8, 9, 10, 11 },
      g = { { 1, 2, 5, 6, 10 }, { 3, 7, 8, 9, 11 } },
    },
  },
  reserves = {
    { i = 990101, n = "Warden's Keyring", p = { 4, 5, 6 } },
    { i = 990102, n = "Choirmaster's Baton", p = { 7, 8 } },
    { i = 990103, n = "Tidebound Greaves", p = { 1 } },
  },
  holds = { { i = 990201, n = "Ulmoth's Lantern", p = 3 } },
  sales = { { i = 990301, n = "Vault Pearl", g = 300 } },
}
