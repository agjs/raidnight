local ns = loadAddon({
  "Core/Namespace/Namespace.service.lua",
  "Services/Api/Api.core.service.lua",
  "Services/Api/Api.stubs.test.lua",
})
local Api = ns.module("Services.Api")

describe("Api.call", function()
  it("passes on every result", function()
    local first, second, third = Api.call(function(value)
      return value, nil, 3
    end, 1)
    expect(first).toBe(1)
    expect(second).toBeNil()
    expect(third).toBe(3)
  end)

  it("gives nil for a missing or failing function", function()
    expect(Api.call(nil)).toBeNil()
    expect(Api.call(function()
      error("gone")
    end)).toBeNil()
  end)
end)
