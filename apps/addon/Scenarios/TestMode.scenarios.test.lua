-- Test mode: a whole pretend raid night played alone. Nothing of it may reach the game, and the saved data must
-- be exactly what it was. Every scenario ends by checking that the game's error handler saw nothing.
local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local group = scenarios.group
local pastePlan = scenarios.pastePlan
local planText = scenarios.planText
local noErrors = scenarios.noErrors
local printed = scenarios.printed
local copy = scenarios.copy
local reachedTheGame = scenarios.reachedTheGame
local shard = scenarios.shard

-- The Test tab is there once the player leaves the tour that test mode starts with.
---@param ns table
---@param tab string
local function open(ns, tab)
  local tour = ns.module("Features.TestMode").tour()
  if tab == "test" and tour and not tour.free then
    mock.click("Explore freely")
  end
  ns.module("UI.Window").show(tab)
end

-- Presses a button on a tab of the window, the way a player would.
---@param ns table
---@param tab string
---@param text string
---@param nth integer?
local function press(ns, tab, text, nth)
  open(ns, tab)
  mock.click(text, nth)
end

-- What a tab shows, as text.
---@param ns table
---@param tab string
---@return string
local function tabText(ns, tab)
  open(ns, tab)
  return scenarios.tabText(ns, tab)
end

-- The line beside the window's title: the plan in use and its next boss.
---@param ns table
---@return string
local function status(ns)
  return ns.module("UI.Views").status(ns.module("UI.Window.Context").read())
end

-- Runs the roll that is going on to its end: the players roll, and a tie is rolled again. A reserve roll ends when
-- everyone who may roll has rolled; any other the leader ends.
---@param ns table
local function rollToTheEnd(ns)
  local Desk = ns.module("Features.LootDesk")
  for _ = 1, 4 do
    local going = Desk.roll
    if going then
      press(ns, "test", "Players roll")
      if Desk.roll == going then
        press(ns, "loot", "End the roll")
      end
    end
  end
  expect(Desk.roll).toBeNil()
end

-- Sorting, the boss, its loot, the rolls and the report, on the pretend raid. Returns the report.
---@param ns table
---@return table report
local function playTheNight(ns)
  press(ns, "invites", "Invite all")
  press(ns, "test", "Players join")
  press(ns, "raid", "Sort the groups")
  mock.advance(30)
  expect(tabText(ns, "raid")).toContain("As planned")
  press(ns, "leader", "Send")
  press(ns, "test", "Ready check")
  press(ns, "test", "Wipe")
  press(ns, "test", "Boss dies")
  mock.advance(30)
  press(ns, "leader", "Tell the raid")
  press(ns, "test", "Loot drops")
  press(ns, "loot", "Start the roll", 1)
  rollToTheEnd(ns)
  press(ns, "loot", "Give to", 1)
  press(ns, "loot", "Give to", 1)
  press(ns, "report", "Copy the report")
  return ns.module("Core.Codec").unpack(mock.first("EditBox"):GetText())
end

describe("test mode with no plan", function()
  it("plays a night on the sample raid, reaches nothing in the game and leaves the saved data alone", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    local before = copy(RaidNightDB)
    SlashCmdList.RAIDNIGHT("test")
    expect(printed("Test mode is on: a pretend raid of 11 players.")).toBe(true)
    expect(tabText(ns, "raid")).toContain("Nothing reaches the game.")
    expect(tabText(ns, "raid")).toContain("7 to move")
    expect(tabText(ns, "raid")).toContain("Agjs Tester") -- not in the plan: seated where there is room

    local report = playTheNight(ns)
    expect(printed("[Test]|r Invite held back: Petra Lindqvist.")).toBe(true)
    expect(printed("The groups are as planned.")).toBe(true)
    expect(printed("[Test]|r Raid chat: For The Drowned Choir: Hilde Stormrest and Garrick Vole sit out")).toBe(true)
    expect(printed("is reserved by Corvin Ashgrove, Hilde Stormrest and Odo Fennick. Those players: /roll now.")).toBe(
      true
    )
    expect(printed("tied on 95")).toBe(true)
    expect(report.raid).toBe("00000000-0000-0000-0000-000000000000")
    expect(#report.people).toBe(13)
    expect(#report.pulls).toBe(2)
    expect(report.pulls[2].kill).toBe(true)
    expect(#report.pulls[2].dmg > 0).toBe(true)
    -- the wipe killed all thirteen, one of them twice; the kill two
    expect(#report.pulls[1].died).toBe(13)
    expect(report.pulls[1].died[2]).toEqual({ 2, 2 })
    expect(#report.pulls[2].died).toBe(2)
    expect(tabText(ns, "report")).toContain("Deaths  16")
    expect(report.loot[1].how).toBe("reserve")
    expect(report.loot[2].how).toBe("held")
    expect(#report.checks).toBe(1)
    expect(tabText(ns, "report")).toContain("A test record: do not paste it on the site.")
    expect(tabText(ns, "test")).toContain("Chat lines  4")

    press(ns, "test", "Leave test mode")
    expect(printed("Test mode is off.")).toBe(true)
    expect(ns.module("Features.TestMode").on()).toBe(false)
    expect(reachedTheGame()).toBe(0)
    expect(RaidNightDB).toEqual(before)
    expect(ns.module("Core.Store").db).toBe(RaidNightDB)
    expect(tabText(ns, "raid")).toContain("No raid plan yet")
    noErrors()
  end)

  it("runs an open roll to its winner by the timer, and the slash commands work on the pretend raid", function()
    local ns = start({ members = {}, name = "Agjs Tester" })
    SlashCmdList.RAIDNIGHT("test")
    SlashCmdList.RAIDNIGHT("sort")
    mock.advance(30)
    expect(printed("The groups are as planned.")).toBe(true)
    press(ns, "test", "Loot drops")
    expect(printed("No boss has died yet.")).toBe(true)
    press(ns, "test", "Players roll")
    expect(printed("No roll is going.")).toBe(true)
    press(ns, "test", "Boss dies")
    press(ns, "test", "Loot drops")
    expect(tabText(ns, "loot")).toContain("For sale at 300 gold")
    press(ns, "loot", "Start the roll", 2) -- the item nobody reserved
    expect(printed("has no reserves. Anyone who can use it: /roll for main spec, /roll 99 for off spec.")).toBe(true)
    press(ns, "test", "Players roll")
    mock.advance(21) -- the first rolls of a test are a tie: the timer starts the roll again
    expect(printed("tied on 95")).toBe(true)
    press(ns, "test", "Players roll")
    mock.advance(21)
    expect(tabText(ns, "loot")).toContain(" won with ")
    expect(ns.module("Core.Store").session().loot[1]).toBeNil()
    press(ns, "loot", "Give to", 2)
    expect(ns.module("Core.Store").session().loot[1].how).toBe("roll")
    press(ns, "test", "Reset the test")
    expect(tabText(ns, "loot")).toContain("Nothing has dropped yet")
    expect(tabText(ns, "report")).toContain("Nothing recorded yet")
    SlashCmdList.RAIDNIGHT("test")
    expect(ns.module("Features.TestMode").on()).toBe(false)
    expect(reachedTheGame()).toBe(0)
    noErrors()
  end)
end)

describe("test mode and handing out loot", function()
  -- Test mode with a boss dead and its loot open: a reserved item, a held one, one for sale and one nobody reserved.
  ---@return table ns
  ---@return FeaturesLootDesk Desk
  ---@return table before the saved data before the test
  local function lootOpen(beforeTheDrop)
    local ns = start({ members = {}, name = "Agjs Tester" })
    local before = copy(RaidNightDB)
    SlashCmdList.RAIDNIGHT("test")
    press(ns, "test", "Boss dies")
    if beforeTheDrop then
      beforeTheDrop(ns)
    end
    press(ns, "test", "Loot drops")
    return ns, ns.module("Features.LootDesk"), before
  end

  -- The reserve roll that is going on: everyone who reserved rolls, the first time to a tie that is rolled again.
  ---@param ns table
  ---@param Desk FeaturesLootDesk
  ---@return string winner
  local function reserveRoll(ns, Desk)
    while Desk.roll do
      press(ns, "test", "Players roll")
    end
    return Desk.resultFor(990101).winners[1]
  end

  -- Nothing of it reached the game, and the saved data is what it was, in the test and after it.
  ---@param ns table
  ---@param before table
  local function nothingReal(ns, before)
    expect(reachedTheGame()).toBe(0)
    expect(RaidNightDB).toEqual(before)
    press(ns, "test", "Leave test mode")
    expect(RaidNightDB).toEqual(before)
    expect(reachedTheGame()).toBe(0)
    noErrors()
  end

  it(
    "by one click: a reserve roll with a tie, the held item, the item nobody reserved, and not the one for sale",
    function()
      local ns, Desk, before = lootOpen()
      mock.advance(30)
      expect(Desk.roll).toBeNil() -- off at first: nothing happens by itself
      expect(tabText(ns, "test")).toContain("Handed out  0")
      press(ns, "loot", "Hand out this loot")
      expect(tabText(ns, "loot")).toContain("Handing out. Close the loot to stop.")
      mock.advance(2)
      expect(Desk.roll.i).toBe(990101)
      local winner = reserveRoll(ns, Desk)
      expect(printed("tied on 95")).toBe(true)
      mock.advance(2)
      expect(printed("[Test]|r " .. winner .. " gets ")).toBe(true)
      mock.advance(2)
      expect(printed("[Test]|r Maren Duskwillow gets ")).toBe(true)
      mock.advance(2)
      expect(Desk.roll.i).toBe(999901) -- the click rolls for the item nobody reserved
      press(ns, "test", "Players roll")
      mock.advance(24)
      expect(tabText(ns, "test")).toContain("Handed out  3")
      expect(tabText(ns, "test")).toContain("Loot  1 item in the loot window")
      expect(tabText(ns, "loot")).toContain("For sale at 300 gold")
      expect(printed("What is left of this loot waits for your click on the Loot tab.")).toBe(true)
      local loot = ns.module("Core.Store").session().loot
      expect({ loot[1].how, loot[2].how, loot[3].how }).toEqual({ "reserve", "held", "roll" })
      -- settled: the click is there again, but not offered for the item for sale, which never goes out by itself
      expect(Desk.autoState()).toBe("offer")
      ns.module("UI.Window").show("loot")
      expect(mock.hasButton("Hand out this loot")).toBe(false)
      nothingReal(ns, before)
    end
  )

  it("always on with /rn auto: a hand-over the game refuses, and the same loot from a second corpse", function()
    local ns, Desk, before = lootOpen(function(ns)
      SlashCmdList.RAIDNIGHT("auto")
      press(ns, "test", "Bags full")
    end)
    expect(printed("Automatic hand-out is on")).toBe(true)
    expect(tabText(ns, "loot")).toContain("Automatic hand-out is on. /rn auto stops it.")
    mock.advance(2)
    local winner = reserveRoll(ns, Desk)
    mock.advance(2)
    expect(printed("[Test]|r " .. winner .. "'s bags are full: ")).toBe(true)
    mock.advance(8)
    expect(printed("Warden's Keyring did not reach " .. winner .. " in time: give it by click on the Loot tab.")).toBe(
      true
    )
    expect(printed("[Test]|r Maren Duskwillow gets ")).toBe(true) -- the desk went on with the held item
    mock.advance(2)
    press(ns, "test", "Players roll")
    mock.advance(30)
    expect(tabText(ns, "test")).toContain("Handed out  2")
    expect(tabText(ns, "test")).toContain("Loot  2 items in the loot window") -- the refused item and the one for sale
    press(ns, "loot", "Give to " .. winner:match("^%S+")) -- by click, as the addon said
    expect(tabText(ns, "test")).toContain("Handed out  3")

    press(ns, "test", "Second corpse")
    mock.advance(2)
    expect(Desk.roll.i).toBe(990101) -- rolled for again: the first corpse's roll is not this one's
    reserveRoll(ns, Desk)
    mock.advance(4)
    expect(tabText(ns, "test")).toContain("Handed out  5") -- the reserved item, and the held one once more
    nothingReal(ns, before)
  end)
end)

-- A leader's real night, half recorded: a plan with groups, a kill, a finished roll at the desk. Then the group
-- is left, as test mode asks.
---@return table ns
local function halfRecordedNight()
  local ns = start({ members = group() })
  pastePlan(
    ns,
    planText(ns, function(raw)
      raw.bosses[1].g = { { 1, 2 }, { 3, 4 } }
      raw.bosses[2].g = { { 1, 2 }, { 3, 5 } }
    end)
  )
  mock.fire("ENCOUNTER_START", 501, "Chillhowl", 3, 10)
  mock.advance(300)
  mock.fire("ENCOUNTER_END", 501, "Chillhowl", 3, 10, 1)
  mock.state.loot = { shard }
  mock.fire("LOOT_OPENED", false, false)
  press(ns, "loot", "Start the roll")
  mock.fire("CHAT_MSG_SYSTEM", "Vexa Nightbloom rolls 71 (1-100)")
  press(ns, "loot", "End the roll")
  mock.advance(60)
  mock.state.members, mock.state.loot = {}, {}
  mock.fire("GROUP_ROSTER_UPDATE")
  mock.advance(60)
  return ns
end

describe("test mode beside a real night", function()
  it("uses the loaded plan, and gives the plan, the record and the loot desk back untouched", function()
    local ns = halfRecordedNight()
    local Store, Current = ns.module("Core.Store"), ns.module("Features.PlanInUse")
    local before, sink = copy(RaidNightDB), reachedTheGame()
    SlashCmdList.RAIDNIGHT("test")
    expect(status(ns)).toContain("The Barrow Deeps")
    expect(tabText(ns, "test")).toContain("A pretend raid from your loaded plan.")
    expect(tabText(ns, "report")).toContain("Nothing recorded yet")

    -- the game goes on around the test: the player is in a real raid with loot open, and its events arrive
    mock.state.members, mock.state.loot, mock.state.masterLooter = group(), { shard }, true
    mock.fire("CHAT_MSG_LOOT", "Quill Greymantle receives loot: " .. shard .. ".")
    mock.fire("ENCOUNTER_START", 502, "Well of Sorrow", 3, 10)
    expect(Store.session()).toBeNil()
    local report = playTheNight(ns)
    expect(report.raid).toBe("00000000-0000-0000-0000-000000000000")
    expect(report.people[1].id).toBe("c-brakk")
    expect(reachedTheGame()).toBe(sink)

    -- a reload or a logout now would save exactly what was there before the test
    expect(RaidNightDB).toEqual(before)
    press(ns, "test", "Leave test mode")
    expect(RaidNightDB).toEqual(before)
    expect(Current.plan.raid.id).toBe("raid-1")
    expect(#Store.session().pulls).toBe(1)
    expect(ns.module("Features.LootDesk").receiver(17064)).toBe("Vexa Nightbloom")
    expect(reachedTheGame()).toBe(sink)
    noErrors()
  end)

  it("does not survive a reload, and the reload finds the saved data as it was", function()
    local ns = halfRecordedNight()
    local before = copy(RaidNightDB)
    SlashCmdList.RAIDNIGHT("test")
    press(ns, "test", "Boss dies")
    press(ns, "test", "Loot drops")
    local saved = RaidNightDB
    mock.install({ members = {} })
    RaidNightDB = saved
    local again = mock.loadToc("", "RaidNight")
    expect(again.module("Features.TestMode").on()).toBe(false)
    expect(RaidNightDB).toEqual(before)
    expect(again.module("Features.PlanInUse").plan.raid.id).toBe("raid-1")
    expect(tabText(again, "raid")).toContain("Join the raid group to see the groups.")
    noErrors()
  end)

  it("keeps a plan pasted during the test for the test only", function()
    local ns = start({ members = {} })
    SlashCmdList.RAIDNIGHT("test")
    pastePlan(ns)
    expect(printed("This plan is for the test only.")).toBe(true)
    expect(status(ns)).toContain("The Barrow Deeps")
    expect(RaidNightDB.plan).toBeNil()
    SlashCmdList.RAIDNIGHT("test")
    expect(ns.module("Features.PlanInUse").plan).toBeNil()
    noErrors()
  end)
end)

describe("test mode and a real group", function()
  it("does not start in a group or in a fight, and says so", function()
    local ns = start({ members = group() })
    SlashCmdList.RAIDNIGHT("test")
    expect(printed("Test mode starts only outside a group and out of combat.")).toBe(true)
    mock.state.members, mock.state.combat = {}, true
    SlashCmdList.RAIDNIGHT("test")
    expect(ns.module("Features.TestMode").on()).toBe(false)
    noErrors()
  end)

  it("ends by itself when the player joins a group, and the addon then sees that group", function()
    local ns = start({ members = {}, leader = false, name = "Quill Greymantle" })
    SlashCmdList.RAIDNIGHT("test")
    press(ns, "test", "Boss dies")
    mock.state.members = group()
    mock.fire("GROUP_ROSTER_UPDATE")
    expect(printed("You are in a group now. Test mode is off.")).toBe(true)
    expect(ns.module("Features.TestMode").on()).toBe(false)
    mock.advance(30)
    expect(mock.registry.sent[1].message).toBe("Q") -- it asks the real leader for the plan, as after any join
    expect(tabText(ns, "raid")).toContain("No raid plan yet")
    expect(ns.module("Core.Store").session()).toBeNil()
    noErrors()
  end)
end)
