local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.loot.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.lootSlots", function()
  it("leaves out slots without an item", function()
    ns.withGlobals({
      GetNumLootItems = function()
        return 2
      end,
      GetLootSlotLink = function(slot)
        return slot == 2 and "item:17064" or nil
      end,
      GetLootSlotInfo = function()
        return 134400, "Item", 1, nil, 4
      end,
    }, function()
      expect(Api.lootSlots()).toEqual({ { slot = 2, link = "item:17064", quality = 4 } })
    end)
  end)
end)

describe("Api.lootSource", function()
  it("names the corpse, or nothing when the game does not say", function()
    local source
    local globals = {
      GetNumLootItems = function()
        return 1
      end,
      GetLootSourceInfo = function()
        return source, 1
      end,
    }
    ns.withGlobals(globals, function()
      expect(Api.lootSource()).toBeNil()
      source = "Creature-1"
      expect(Api.lootSource()).toBe("Creature-1")
    end)
  end)
end)

describe("Api.giveLoot", function()
  it("gives nobody the item when two candidates fit the name", function()
    local given = {}
    local candidates = { "Brakk Stonehollow", "Brakk Ashfall", "Vexa Nightbloom" }
    ns.withGlobals({
      IsMasterLooter = function()
        return true
      end,
      GetNumLootItems = function()
        return 1
      end,
      GetMasterLootCandidate = function(_, candidate)
        return candidates[candidate]
      end,
      GiveMasterLoot = function(_, candidate)
        given[#given + 1] = candidate
      end,
    }, function()
      local function named(first)
        return function(name)
          return name:find(first, 1, true) == 1
        end
      end
      expect(Api.giveLoot(1, named("Brakk"))).toBe(false)
      expect(given).toEqual({})
      expect(Api.giveLoot(1, named("Vexa"))).toBe(true)
      expect(given).toEqual({ 3 })
    end)
  end)
end)

describe("Api.isLootCandidate", function()
  it("says whether the game offers exactly one candidate who fits, to a master looter with the loot open", function()
    local candidates = { "Brakk Stonehollow", "Brakk Ashfall", "Vexa Nightbloom" }
    local master = true
    ns.withGlobals({
      IsMasterLooter = function()
        return master
      end,
      GetNumLootItems = function()
        return 1
      end,
      GetMasterLootCandidate = function(_, candidate)
        return candidates[candidate]
      end,
    }, function()
      local function named(first)
        return function(name)
          return name:find(first, 1, true) == 1
        end
      end
      expect(Api.isLootCandidate(1, named("Vexa"))).toBe(true)
      expect(Api.isLootCandidate(1, named("Brakk"))).toBe(false) -- two fit
      expect(Api.isLootCandidate(1, named("Quill"))).toBe(false)
      master = false
      expect(Api.isLootCandidate(1, named("Vexa"))).toBe(false)
    end)
  end)
end)
