local views = require("views")
local ns = loadAddon(views.FILES)
local Views, Session = ns.module("UI.Views"), ns.module("Features.Session")

describe("Views.lootHead", function()
  local shard = { id = 17064, name = "Shard of the Scale" }

  local function head(overrides)
    local ctx = { drops = { shard } }
    for key, value in pairs(overrides or {}) do
      ctx[key] = value
    end
    local blocks = {}
    Views.lootHead(blocks, views.context(ns, ctx))
    return blocks
  end

  it("counts what waits, the lesser items too, and says drops to a player without lead", function()
    expect(head()[1].text).toBe("1 to hand out")
    expect(head({ lesser = { { id = 1, name = "Ring", quality = 3 } } })[1].text).toBe("2 to hand out")
    expect(head({ canLead = false })[1].text).toBe("1 dropped")
    expect(head({ canLead = false })[1].status).toBeNil()
  end)

  it("names the boss that died last tonight", function()
    local session = Session.new(nil, 1000)
    session.pulls = { { name = "Chillhowl", kill = true }, { name = "Well of Sorrow", kill = false } }
    expect(head({ session = session })[1].text).toBe("Chillhowl \194\183 1 to hand out")
  end)

  it("says how the loot stands for this player", function()
    local function status(overrides)
      return head(overrides)[1].status
    end
    expect(status()).toEqual({ text = "Loot is closed" })
    expect(status({ canGive = true }).text).toBe("You are master looter \194\183 loot is open")
    expect(status({ canGive = true, handOut = "always" }).text).toBe("Automatic hand-out is on")
    expect(status({ canGive = true, handOut = "running" }).text).toBe("Handing out \194\183 close the loot to stop")
    local following = { i = 17064, rolls = {}, following = "Brakk Stonehollow" }
    expect(status({ canLead = false, roll = following })).toEqual({
      text = "Brakk is handing out the loot",
      tone = "green",
    })
  end)

  it("offers the master looter one click for the open loot, in a line of its own", function()
    local blocks = head({ canGive = true, handOut = "offer" })
    expect(blocks[2].kind).toBe("line")
    expect(blocks[2].button).toEqual({ text = "Hand out this loot", action = { type = "handOut" }, style = "commit" })
    expect(blocks[3]).toEqual({ kind = "gap" })
    expect(#head({ canGive = true })).toBe(1)
    expect(#head({ canGive = true, handOut = "running" })).toBe(1)
    expect(#head({ canGive = true, handOut = "offer", roll = { i = 17064, rolls = {} } })).toBe(1)
  end)

  it("does not offer the click when only items for sale are left, which never go out by themselves", function()
    local blocks = head({
      canGive = true,
      handOut = "offer",
      info = function()
        return { reserved = {}, price = 500 }
      end,
    })
    expect(#blocks).toBe(1)
  end)
end)
