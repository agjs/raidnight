local fixtures = require("fixtures")
local mock = require("wow-mock")
local scenarios = require("scenarios")
local noErrors, printed, said = scenarios.noErrors, scenarios.printed, scenarios.said

local shard = scenarios.shard -- reserved by Quill and Vexa
local plain = fixtures.link(17001, "Plain Blade") -- no reserves
local crown = fixtures.link(17080, "Crown of Frost") -- held for Mendra
local ember = fixtures.link(17090, "Ember of the Deep") -- for sale

-- The leader is master looter and opens this loot.
local function open(links, source)
  mock.state.loot = links
  mock.state.lootSource = source or "corpse-1"
  mock.fire("LOOT_OPENED", false, false)
end

local function start(links, change)
  local ns = scenarios.start({ members = scenarios.group(), masterLooter = true })
  scenarios.pastePlan(ns, scenarios.planText(ns, change))
  open(links)
  return ns.module("Features.LootDesk"), ns
end

local function roll(name, value)
  mock.fire("CHAT_MSG_SYSTEM", name .. " rolls " .. value .. " (1-100)")
end

-- What the game does when an item is handed out: the slot empties, and the raid reads who got it.
local function arrive(slot, name)
  local link = mock.state.loot[slot]
  mock.state.loot[slot] = false
  mock.fire("LOOT_SLOT_CLEARED", slot)
  mock.fire("CHAT_MSG_LOOT", name .. " receives loot: " .. link .. ".")
end

describe("the loot desk as master looter", function()
  it("rolls for one item after the other and gives each to its winner", function()
    local Desk, ns = start({ shard, plain, crown })
    mock.advance(2)
    expect(Desk.roll.i).toBe(17064)
    roll("Brakk Stonehollow", 100) -- did not reserve it
    roll("Vexa Nightbloom", 71)
    roll("Quill Greymantle", 40) -- the last reserver: the roll ends here
    mock.advance(2)
    expect(mock.registry.given).toEqual({ { link = shard, to = "Vexa Nightbloom" } })
    expect(Desk.roll).toBeNil() -- the next roll waits until the item has left
    arrive(1, "Vexa Nightbloom")
    mock.advance(2)
    expect(Desk.roll.i).toBe(17001)
    expect(said("Anyone who can use it")).toBe(true)
    roll("Brakk Stonehollow", 12)
    mock.advance(22)
    expect(mock.registry.given[2]).toEqual({ link = plain, to = "Brakk Stonehollow" })
    arrive(2, "Brakk Stonehollow")
    mock.advance(2)
    expect(mock.registry.given[3]).toEqual({ link = crown, to = "Mendra Thornwick" })
    arrive(3, "Mendra Thornwick")
    mock.advance(60)
    expect(#mock.registry.given).toBe(3)
    expect(ns.module("Core.Store").session().loot[1].how).toBe("reserve")
    noErrors()
  end)

  it("rolls again for a second copy, whichever of the game's two answers comes first", function()
    for _, chatFirst in ipairs({ true, false }) do
      local Desk = start({ shard, shard })
      mock.advance(2)
      roll("Vexa Nightbloom", 71)
      mock.advance(22)
      local message = "Vexa Nightbloom receives loot: " .. shard .. "."
      if chatFirst then
        mock.fire("CHAT_MSG_LOOT", message)
      else
        mock.state.loot[1] = false
        mock.fire("LOOT_SLOT_CLEARED", 1)
      end
      mock.advance(1)
      if chatFirst then
        mock.state.loot[1] = false
        mock.fire("LOOT_SLOT_CLEARED", 1)
      else
        mock.fire("CHAT_MSG_LOOT", message)
      end
      mock.advance(2)
      expect(#mock.registry.given).toBe(1)
      expect(Desk.roll.i).toBe(17064)
      noErrors()
    end
  end)

  it("does not give a second copy to the winner of the first by a click in between", function()
    local Desk = start({ shard, shard })
    mock.advance(2)
    roll("Vexa Nightbloom", 71)
    mock.advance(22)
    expect((Desk.give(17064))).toBe(false)
    expect(#mock.registry.given).toBe(1)
  end)

  it("leaves items for sale and items nobody rolled for to the leader", function()
    local Desk = start({ ember, shard })
    mock.advance(60)
    expect(Desk.roll).toBeNil()
    expect(Desk.resultFor(17064).winners).toEqual({})
    expect(mock.registry.given).toEqual({})
    noErrors()
  end)

  it("moves on when the game does not hand an item over, and tries again when the loot is reopened", function()
    local Desk = start({ crown, shard })
    mock.advance(2)
    expect(#mock.registry.given).toBe(1)
    mock.advance(8)
    expect(printed("The game did not give the item to Mendra Thornwick.")).toBe(true)
    expect(Desk.roll.i).toBe(17064)
    Desk.finishNow()
    open({ crown, shard })
    mock.advance(2)
    expect(#mock.registry.given).toBe(2)
    noErrors()
  end)

  it("waits for the loot to be opened again when it is closed during a roll", function()
    start({ shard })
    mock.advance(2)
    roll("Vexa Nightbloom", 71)
    mock.state.loot = {}
    mock.advance(25)
    expect(printed("Open the loot again to give Vexa Nightbloom the item and go on.")).toBe(true)
    mock.state.quality[5] = 1
    open({ fixtures.link(5, "Rag") }) -- a trash mob in between changes nothing
    mock.advance(5)
    open({ shard })
    mock.advance(2)
    expect(mock.registry.given).toEqual({ { link = shard, to = "Vexa Nightbloom" } })
    noErrors()
  end)

  it("rolls again when the same item drops from another corpse", function()
    local Desk = start({ shard })
    mock.advance(2)
    roll("Vexa Nightbloom", 71)
    mock.state.loot = {}
    mock.advance(25)
    open({ shard }, "corpse-2")
    mock.advance(2)
    expect(mock.registry.given).toEqual({})
    expect(Desk.roll.i).toBe(17064)
    noErrors()
  end)
end)

describe("the loot desk without clicks", function()
  it("does nothing for a player who is not the master looter", function()
    local Desk = start({ shard })
    mock.state.masterLooter = false
    open({ shard })
    mock.advance(5)
    expect(Desk.roll).toBeNil()
  end)

  it("does nothing when it is turned off, and goes on when it is turned on", function()
    local Desk = start({ shard })
    SlashCmdList.RAIDNIGHT("auto")
    mock.advance(5)
    expect(Desk.roll).toBeNil()
    SlashCmdList.RAIDNIGHT("auto")
    mock.advance(2)
    expect(Desk.roll.i).toBe(17064)
    noErrors()
  end)

  it("starts no roll without a plan, and goes on once it is pasted", function()
    local ns = scenarios.start({ members = scenarios.group(), masterLooter = true })
    local Desk = ns.module("Features.LootDesk")
    open({ shard, plain })
    mock.advance(10)
    expect(Desk.roll).toBeNil()
    expect(printed("There is no raid plan")).toBe(true)
    scenarios.pastePlan(ns)
    mock.advance(2)
    expect(Desk.roll.allowed).toEqual({ "Quill Greymantle", "Vexa Nightbloom" })
    noErrors()
  end)

  it("starts no roll the raid would not hear of, but still gives the item after the leader's own roll", function()
    local Desk = start({ shard })
    SlashCmdList.RAIDNIGHT("quiet")
    mock.advance(10)
    expect(Desk.roll).toBeNil()
    Desk.start(17064)
    roll("Vexa Nightbloom", 71)
    mock.advance(22)
    expect(#mock.registry.given).toBe(1)
    noErrors()
  end)
end)
