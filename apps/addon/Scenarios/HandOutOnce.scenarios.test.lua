-- One result, one hand-over: whatever order the game's answers come in, however late, and whoever is in the raid.
-- Every scenario ends by checking that the game's error handler saw nothing.
local mock = require("wow-mock")
local scenarios = require("scenarios")
local handout = require("handout")
local noErrors, printed = scenarios.noErrors, scenarios.printed
local shard, plain, crown = handout.shard, handout.plain, handout.crown
local open, close, roll, arrive, given = handout.open, handout.close, handout.roll, handout.arrive, handout.given

local ALWAYS = { always = true }
local LATE = "Shard of the Scale did not reach Vexa Nightbloom in time: give it by click on the Loot tab."

-- Two copies of the shard, and Vexa has just been handed the first.
---@return FeaturesLootDesk
local function firstCopyGiven()
  local Desk = handout.start({ shard, shard }, ALWAYS)
  mock.advance(2)
  roll("Vexa Nightbloom", 71)
  roll("Quill Greymantle", 40)
  mock.advance(2)
  expect(given()).toBe(1)
  return Desk
end

---@param text string
---@return integer
local function timesPrinted(text)
  local count = 0
  for _, line in ipairs(mock.registry.printed) do
    if line:find(text, 1, true) then
      count = count + 1
    end
  end
  return count
end

-- The three things that follow a hand-over: the item leaves the window, the raid reads who got it, and the time the
-- desk waits runs out.
local ANSWERS = {
  slot = function()
    handout.leaves(1)
  end,
  chat = function()
    handout.reads("Vexa Nightbloom", shard)
  end,
  timer = function()
    mock.advance(8)
  end,
}

describe("two copies of one item and one winner", function()
  local ORDERS = {
    { "slot", "chat", "timer" },
    { "chat", "slot", "timer" },
    { "slot", "timer", "chat" },
    { "chat", "timer", "slot" },
    { "timer", "slot", "chat" },
    { "timer", "chat", "slot" },
  }

  it("never give the winner both by themselves, in any order of the game's answers", function()
    for _, order in ipairs(ORDERS) do
      local Desk = firstCopyGiven()
      for _, answer in ipairs(order) do
        ANSWERS[answer]()
        expect(given()).toBe(1)
      end
      -- in time, the second copy gets its own roll; too late, it is the leader's
      local inTime = order[1] == "slot" or (order[1] == "chat" and order[2] == "slot")
      expect(Desk.roll ~= nil).toBe(inTime)
      mock.advance(30)
      expect(given()).toBe(1)
      expect(timesPrinted(LATE)).toBe(inTime and 0 or 1)
      close()
      Desk.finishNow()
      open({ shard }) -- the second copy, on the same corpse
      mock.advance(30)
      expect(given()).toBe(1)
      noErrors()
    end
  end)

  it("never give the winner both when the game answers nothing at all", function()
    local Desk = firstCopyGiven()
    mock.advance(60)
    close()
    open({ shard, shard })
    mock.advance(60)
    expect(given()).toBe(1)
    expect(Desk.roll).toBeNil()
    expect(timesPrinted(LATE)).toBe(1)
    noErrors()
  end)
end)

describe("a hand-over the game does not carry out in time", function()
  local REFUSED = "Crown of Frost did not reach Mendra Thornwick in time: give it by click on the Loot tab."

  it("is told once, the desk moves on, and the item stays with the leader for this corpse", function()
    local Desk = handout.start({ crown, shard }, ALWAYS)
    mock.advance(2)
    expect(given()).toBe(1)
    mock.advance(8)
    expect(timesPrinted(REFUSED)).toBe(1)
    expect(Desk.roll.i).toBe(17064)
    Desk.finishNow()
    close()
    open({ crown, shard })
    mock.advance(30)
    expect(given()).toBe(1)
    expect(timesPrinted(REFUSED)).toBe(1)
    expect((Desk.give(17080))).toBe(true) -- by click
    expect(given()).toBe(2)
    noErrors()
  end)

  it("stays with the leader across a reload, until another corpse drops the item", function()
    handout.start({ crown }, ALWAYS)
    mock.advance(10)
    handout.reload()
    handout.kill()
    open({ crown })
    mock.advance(30)
    expect(given()).toBe(0)
    close()
    open({ crown }, "corpse-2")
    mock.advance(2)
    expect(mock.registry.given).toEqual({ { link = crown, to = "Mendra Thornwick" } })
    noErrors()
  end)

  it("stays with the leader when the game does not say which corpse the loot is from", function()
    handout.start({ crown }, { always = true, source = false })
    mock.advance(10)
    close()
    open({ crown }, false)
    mock.advance(30)
    expect(given()).toBe(1)
    noErrors()
  end)
end)

describe("the loot window closing around a hand-over", function()
  it("after the item left is no doubt: the next loot is handed out, also when the game hides the corpse", function()
    handout.start({ crown }, { always = true, source = false })
    mock.advance(2)
    expect(given()).toBe(1)
    handout.leaves(1)
    handout.reads("Mendra Thornwick", crown)
    close() -- the game closes the empty window by itself
    open({ crown }, false) -- the next boss drops it too
    mock.advance(2)
    expect(given()).toBe(2)
    noErrors()
  end)

  it("before the item left is doubt: it stays with the leader, and nothing is rolled again by itself", function()
    local Desk = firstCopyGiven()
    close()
    open({ shard, shard })
    mock.advance(30)
    expect(given()).toBe(1)
    expect(Desk.roll).toBeNil()
    noErrors()
  end)

  it("between the game's two answers still records how the item was won", function()
    local Desk, ns = handout.start({ shard }, ALWAYS)
    mock.advance(2)
    roll("Vexa Nightbloom", 71)
    roll("Quill Greymantle", 40)
    mock.advance(2)
    handout.leaves(1)
    close()
    mock.advance(1)
    handout.reads("Vexa Nightbloom", shard)
    expect(ns.module("Core.Store").session().loot[1].how).toBe("reserve")
    mock.advance(5)
    expect(Desk.resultFor(17064)).toBeNil()
    noErrors()
  end)
end)

describe("a held item that drops twice", function()
  it("goes to its player once by itself: the second copy waits for the click", function()
    handout.start({ crown, crown }, ALWAYS)
    mock.advance(2)
    arrive(1, "Mendra Thornwick")
    mock.advance(30)
    expect(given()).toBe(1)
    expect(printed("What is left of this loot waits for your click on the Loot tab.")).toBe(true)
    noErrors()
  end)
end)

describe("who an item can go to", function()
  it("is never a player whose name fits two raid members, whatever the game calls its candidates", function()
    local members = scenarios.group()
    members[5] = { name = "Vexa Duskfall", class = "MAGE", online = true }
    -- the game shows first names, and only one Vexa may be given the item: nobody can tell which
    local setup = { members = members, candidates = { "Brakk", "Mendra", "Quill", "Vexa" } }
    local Desk = handout.start({ shard }, { always = true, setup = setup })
    mock.advance(2)
    roll("Vexa Nightbloom", 71)
    roll("Quill Greymantle", 40)
    mock.advance(30)
    expect(given()).toBe(0)
    expect(select(2, Desk.give(17064))).toBe(
      "Vexa Nightbloom cannot be given that item right now. They may be too far away."
    )
    noErrors()
  end)

  it("is never someone outside the raid: a stranger's roll nearby does not count", function()
    local Desk = handout.start({ plain }, ALWAYS)
    mock.advance(2)
    roll("A Stranger", 100)
    roll("Brakk", 12) -- a first name that fits one raid member
    mock.advance(22)
    expect(Desk.resultFor(17001).winners).toEqual({ "Brakk Stonehollow" })
    expect(mock.registry.given).toEqual({ { link = plain, to = "Brakk Stonehollow" } })
    noErrors()
  end)

  it("is nobody when the winner has left the raid", function()
    local Desk = handout.start({ shard }, ALWAYS)
    mock.advance(2)
    roll("Vexa Nightbloom", 71)
    table.remove(mock.state.members, 4) -- Vexa leaves
    mock.advance(30)
    expect(given()).toBe(0)
    expect(select(2, Desk.give(17064))).toBe(
      "Vexa Nightbloom is not one player of this raid. Hand the item out in the game's own loot window."
    )
    noErrors()
  end)

  it("is nobody once the player stops being the master looter in the middle of a roll", function()
    local Desk = handout.start({ shard }, ALWAYS)
    mock.advance(2)
    mock.state.masterLooter = false
    roll("Vexa Nightbloom", 71)
    mock.advance(40)
    expect(Desk.resultFor(17064).winners).toEqual({ "Vexa Nightbloom" })
    expect(given()).toBe(0)
    noErrors()
  end)
end)
