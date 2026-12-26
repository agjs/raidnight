local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.tooltip.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.onItemTooltip", function()
  it("gives the item's id from the new tooltip system", function()
    local hook, seen
    ns.withGlobals({
      Enum = { TooltipDataType = { Item = 0 } },
      TooltipDataProcessor = {
        AddTooltipPostCall = function(_, fn)
          hook = fn
        end,
      },
    }, function()
      expect(Api.onItemTooltip(function(_, id)
        seen = id
      end)).toBe(true)
      hook({}, { id = 17064 })
    end)
    expect(seen).toBe(17064)
  end)
end)
