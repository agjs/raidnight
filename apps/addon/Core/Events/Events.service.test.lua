local mock = require("wow-mock").install()
local ns = loadAddon({ "Core/Namespace/Namespace.service.lua", "Core/Events/Events.service.lua" })
local Events = ns.module("Core.Events")
---@type table<string, any>
local registry = mock.registry
local secret = mock.SECRET

describe("Events.on", function()
  it("passes a game event on, and a failing handler does not stop the others", function()
    local got = {}
    Events.on("PLAYER_LOGIN", function()
      error("first handler broke")
    end)
    Events.on("PLAYER_LOGIN", function(event, value)
      got = { event, value }
    end)
    mock.fire("PLAYER_LOGIN", 5)
    expect(got).toEqual({ "PLAYER_LOGIN", 5 })
    expect(#registry.errors).toBe(1)
    expect(registry.errors[1]).toContain("first handler broke")
  end)

  it("puts nil in place of a hidden value", function()
    local got
    Events.on("PLAYER_LOGOUT", function(_, first, second, third)
      got = { first == nil, second, third == nil }
    end)
    mock.fire("PLAYER_LOGOUT", secret, "seen", secret)
    expect(got).toEqual({ true, "seen", true })
  end)

  it("reports an event the client does not have instead of stopping", function()
    local before = #registry.errors
    Events.on("NO_SUCH_EVENT", function() end)
    expect(#registry.errors).toBe(before + 1)
  end)
end)

describe("Events.subscribe", function()
  it("hands a topic and its values to every subscriber", function()
    local got = {}
    Events.subscribe("plan", function(topic, value)
      got[#got + 1] = topic .. ":" .. value
    end)
    Events.emit("plan", "new")
    Events.emit("nobody listens", "x")
    expect(got).toEqual({ "plan:new" })
  end)
end)

describe("Events.divert", function()
  it("keeps the game from the handlers, which then hear only what is pretended", function()
    local heard, real = {}, {}
    Events.on("PLAYER_ALIVE", function(_, value)
      heard[#heard + 1] = value
    end)
    Events.divert(function(event)
      real[#real + 1] = event
    end)
    mock.fire("PLAYER_ALIVE", "from the game")
    Events.pretend("PLAYER_ALIVE", "pretended")
    Events.pretend("PLAYER_DEAD", "nobody listens")
    expect(heard).toEqual({ "pretended" })
    expect(real).toEqual({ "PLAYER_ALIVE" })
    Events.divert(nil)
    mock.fire("PLAYER_ALIVE", "from the game again")
    expect(heard).toEqual({ "pretended", "from the game again" })
  end)
end)
