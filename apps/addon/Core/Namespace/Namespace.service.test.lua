local ns = loadAddon({ "Core/Namespace/Namespace.service.lua" })

describe("ns", function()
  it("knows the addon's name", function()
    expect(ns.name).toBe("RaidNight")
  end)

  it("gives the same module for the same name, and another for another name", function()
    local first = ns.module("Core.Sample")
    expect(ns.module("Core.Sample")).toBe(first)
    expect(ns.module("Core.Other") == first).toBe(false)
  end)
end)
