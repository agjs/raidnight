-- What the hand-out tests share: a master looter who pasted the sample plan, and what the game does around loot.
local fixtures = require("fixtures")
local mock = require("wow-mock")
local scenarios = require("scenarios")

local Helpers = {}

Helpers.shard = scenarios.shard -- reserved by Quill and Vexa
Helpers.plain = fixtures.link(17001, "Plain Blade") -- the plan says nothing about it
Helpers.crown = fixtures.link(17080, "Crown of Frost") -- held for Mendra
Helpers.ember = fixtures.link(17090, "Ember of the Deep") -- for sale

-- The loot window opens on a corpse. `source` is the corpse's id; false is a game that does not say.
function Helpers.open(links, source)
  mock.state.loot = links
  mock.state.lootSource = source ~= false and (source or "corpse-1") or nil
  mock.fire("LOOT_OPENED", false, false)
end

function Helpers.close()
  mock.state.loot = {}
  mock.fire("LOOT_CLOSED")
end

-- A boss of the plan dies.
function Helpers.kill()
  mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
  mock.advance(60)
  mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 1)
end

-- The master looter with the plan pasted, a boss just dead and its loot open.
-- `options`: always (type /rn auto first), source (see open), change (changes the raw plan), setup (the game's state),
-- noKill (no boss died).
function Helpers.start(links, options)
  options = options or {}
  local setup = { members = scenarios.group(), masterLooter = true }
  for key, value in pairs(options.setup or {}) do
    setup[key] = value
  end
  local ns = scenarios.start(setup)
  scenarios.pastePlan(ns, scenarios.planText(ns, options.change))
  if options.always and not ns.module("Core.Store").setting("autoLoot") then
    SlashCmdList.RAIDNIGHT("auto")
  end
  if not options.noKill then
    Helpers.kill()
  end
  Helpers.open(links, options.source)
  return ns.module("Features.LootDesk"), ns
end

-- The game is reloaded: the addon starts again with what it saved. `setup` is the game's state afterwards.
function Helpers.reload(setup)
  local saved = RaidNightDB
  mock.install(setup or { members = scenarios.group(), masterLooter = true })
  RaidNightDB = saved
  local ns = mock.loadToc("", "RaidNight")
  return ns.module("Features.LootDesk"), ns
end

-- The addon messages a leader's addon sends for the sample plan, changed by `change`.
function Helpers.planMessages(change)
  local ns = scenarios.start({ members = scenarios.group() })
  scenarios.pastePlan(ns, scenarios.planText(ns, change))
  mock.advance(120)
  local messages = {}
  for _, sent in ipairs(mock.registry.sent) do
    messages[#messages + 1] = sent.message
  end
  return messages
end

function Helpers.deliver(messages, sender)
  for _, message in ipairs(messages) do
    mock.fire("CHAT_MSG_ADDON", "RaidNight", message, "RAID", sender)
  end
end

-- The one click on the Loot tab.
function Helpers.click(ns)
  ns.module("UI.Window").show("loot")
  mock.click("Hand out this loot")
end

function Helpers.roll(name, value)
  mock.fire("CHAT_MSG_SYSTEM", name .. " rolls " .. value .. " (1-100)")
end

-- The two things the game does when an item is handed out, each on its own so a test can order them.
function Helpers.leaves(slot)
  mock.state.loot[slot] = false
  mock.fire("LOOT_SLOT_CLEARED", slot)
end

function Helpers.reads(name, link)
  mock.fire("CHAT_MSG_LOOT", name .. " receives loot: " .. link .. ".")
end

function Helpers.arrive(slot, name)
  local link = mock.state.loot[slot]
  Helpers.leaves(slot)
  Helpers.reads(name, link)
end

---@return integer
function Helpers.given()
  return #mock.registry.given
end

return Helpers
