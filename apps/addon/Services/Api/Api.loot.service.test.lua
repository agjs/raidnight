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
