-- The short strategy of a boss: what everyone does, then what each role does. Two to four lines each.
--
-- How a line is written: what happens first, then the one thing to do about it ("Shadow Strike: other tank taunts
-- at once"), with the spell's name as the game shows it. No reasons, one action, at most 52 characters, so it fits
-- its row in the window; the lines of one role together fit one chat line. The line that saves the most lives comes
-- first. They are our own words, from the guide that data/raids.json links for the boss.

---@class RaidNightBossGuide
---@field id string
---@field name string as the site and the game write it: a plan's boss is found by it
---@field everyone string[]
---@field tank string[]
---@field healer string[]
---@field melee string[]
---@field ranged string[]

-- An ability of a boss. `words` are what the strategy calls it besides its name: each place where one of them stands
-- shows the game's tooltip. `note` is a line of our own under that, for a spell whose tooltip says little or nothing.
---@class RaidNightBossSpell
---@field id integer
---@field name string
---@field words string[]?
---@field note string?

-- A stretch of a line: plain words, or the words that stand for an ability.
---@class RaidNightGuideStretch
---@field text string
---@field spell RaidNightBossSpell?

---@class RaidNightGuideRaid
---@field name string
---@field bosses RaidNightBossGuide[]

-- Where a boss stands: its raid, and the how manieth of that raid it is.
---@class RaidNightBossPlace
---@field boss RaidNightBossGuide
---@field raid RaidNightGuideRaid
---@field number integer
