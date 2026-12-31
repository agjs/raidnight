-- The states of the Loot tab, for the leader and for a player without lead. tools/preview/states.lua adds them.
local mock = require("wow-mock")
local stage = require("stage")

local window, leader = stage.module, stage.leader
local killFirstBoss, openLoot, roll = stage.killFirstBoss, stage.openLoot, stage.roll
local link, member, hear = stage.link, stage.member, stage.hear

-- What the leader's addon says dropped from the first boss.
local DROPS = "D~1~1~990101=Warden's Keyring;990201=Ulmoth's Lantern;990301=Vault Pearl;990999=Stairwarden's Greathelm"

---@param state fun(name: string, play: fun())
return function(state)
  state("loot-empty", function()
    leader()
    window("UI.Window").show("loot")
  end)

  state("loot-dropped", function()
    leader()
    killFirstBoss()
    openLoot()
    window("UI.Window").show("loot")
  end)

  -- a roll anyone may join: main spec, off spec, and rolls that do not count
  state("loot-rolling", function()
    leader()
    killFirstBoss()
    openLoot()
    window("UI.Window").show("loot")
    mock.click("Start the roll", 2)
    mock.advance(6)
    roll("Corvin Ashgrove", 71)
    roll("Odo Fennick", 92)
    roll("Hilde Stormrest", 38)
    roll("Maren Duskwillow", 97, 99)
    roll("Nessa Quillfeather", 55, 99)
    roll("Odo Fennick", 100)
    roll("Hilde Stormrest", 500, 1000)
    window("UI.Window").refresh()
  end)

  -- a roll of the ones who reserved the item, one of them twice
  state("loot-rolling-reserve", function()
    leader()
    local raw = window("Core.Json").decode(window("Core.Json").encode(window("Features.TestMode").SAMPLE))
    raw.reserves[1].x = { raw.reserves[1].p[1] }
    window("Core.Store").savePlan(assert(window("Features.Plan").read(raw)), "site", mock.now())
    window("Features.PlanInUse").restore()
    killFirstBoss()
    openLoot()
    window("UI.Window").show("loot")
    mock.click("Start the roll", 1)
    mock.advance(4)
    roll("Corvin Ashgrove", 71)
    roll("Odo Fennick", 40)
    roll("Kaja Wildmane", 99)
    window("UI.Window").refresh()
  end)

  state("loot-won", function()
    leader()
    killFirstBoss()
    openLoot()
    window("UI.Window").show("loot")
    mock.click("Start the roll", 1)
    roll("Corvin Ashgrove", 71)
    roll("Odo Fennick", 40)
    roll("Hilde Stormrest", 12)
    window("UI.Window").refresh()
  end)

  state("loot-tie", function()
    leader()
    killFirstBoss()
    openLoot()
    window("UI.Window").show("loot")
    mock.click("Start the roll", 1)
    for _ = 1, 3 do
      roll("Corvin Ashgrove", 71)
      roll("Odo Fennick", 71)
      roll("Hilde Stormrest", 12)
    end
    window("UI.Window").refresh()
  end)

  -- the winner left the raid: the hand-over is blocked, and says why
  state("loot-blocked", function()
    leader()
    killFirstBoss()
    openLoot()
    window("UI.Window").show("loot")
    mock.click("Start the roll", 1)
    roll("Corvin Ashgrove", 71)
    roll("Odo Fennick", 40)
    roll("Hilde Stormrest", 12)
    for index, who in ipairs(mock.state.members) do
      if who.name == "Corvin Ashgrove" then
        table.remove(mock.state.members, index)
        break
      end
    end
    mock.fire("GROUP_ROSTER_UPDATE")
    mock.advance(1)
    window("UI.Window").refresh()
  end)

  state("loot-handing-out", function()
    leader()
    killFirstBoss()
    openLoot()
    window("UI.Window").show("loot")
    mock.click("Hand out this loot")
    mock.advance(3)
    roll("Corvin Ashgrove", 71)
    window("UI.Window").refresh()
  end)

  state("loot-handed-out", function()
    leader()
    killFirstBoss()
    openLoot()
    window("UI.Window").show("loot")
    mock.click("Start the roll", 1)
    roll("Corvin Ashgrove", 71)
    roll("Odo Fennick", 40)
    roll("Hilde Stormrest", 12)
    window("UI.Window").refresh()
    mock.click("Give to Corvin")
    mock.state.loot[1] = false
    mock.fire("LOOT_SLOT_CLEARED", 1)
    mock.fire("CHAT_MSG_LOOT", "Corvin Ashgrove receives loot: " .. link(990101, "Warden's Keyring") .. ".")
    mock.advance(1)
    window("UI.Window").refresh()
  end)

  -- blue and green items nobody reserved, for the master looter to give away
  state("loot-lesser", function()
    leader()
    killFirstBoss()
    openLoot(true)
    window("UI.Window").show("loot")
  end)

  state("loot-lesser-pick", function()
    leader()
    killFirstBoss()
    openLoot(true)
    window("UI.Window").show("loot")
    mock.click("Give to\226\128\166", 1)
  end)

  -- a player without lead: what the leader's addon says dropped
  state("loot-member", function()
    local leads = member()
    hear(leads, DROPS)
    window("UI.Window").show("loot")
  end)

  state("loot-member-rolling", function()
    local leads = member()
    hear(leads, DROPS)
    hear(leads, "S~990999~20~o~Stairwarden's Greathelm~")
    mock.advance(6)
    roll("Odo Fennick", 92)
    roll("Corvin Ashgrove", 71)
    roll("Maren Duskwillow", 97, 99)
    window("UI.Window").show("loot")
  end)

  state("loot-member-to-roll", function()
    local leads = member()
    hear(leads, DROPS)
    hear(leads, "S~990999~20~o~Stairwarden's Greathelm~")
    mock.advance(3)
    roll("Odo Fennick", 92)
    window("UI.Window").show("loot")
  end)

  -- the player reserved the item twice, and one of their two rolls is in
  state("loot-member-reserve", function()
    local leads = member(function(raw)
      raw.reserves[1].x = { raw.reserves[1].p[1] }
    end)
    hear(leads, DROPS)
    hear(leads, "S~990101~20~r~Warden's Keyring~")
    mock.advance(5)
    roll("Corvin Ashgrove", 64)
    roll("Odo Fennick", 40)
    window("UI.Window").show("loot")
  end)

  state("loot-member-won", function()
    local leads = member()
    hear(leads, DROPS)
    hear(leads, "S~990101~20~r~Warden's Keyring~")
    roll("Corvin Ashgrove", 88)
    roll("Odo Fennick", 40)
    roll("Hilde Stormrest", 12)
    hear(leads, "E~990101~main~88~Corvin Ashgrove")
    window("UI.Window").show("loot")
  end)
end
