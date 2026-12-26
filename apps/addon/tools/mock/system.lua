-- The client's own plumbing: saved data, slash commands, errors, secrets, printing and compression.
local context = require("mock.context")

local system = {}

local function installPrint()
  rawset(_G, "print", function(...)
    local parts = {}
    for i = 1, select("#", ...) do
      parts[#parts + 1] = tostring((select(i, ...)))
    end
    table.insert(context.registry.printed, table.concat(parts, " "))
  end)
end

-- the game's own compression, when a test turns it on: a reversible stand-in that shortens repeated text
local function encodingUtil()
  local SHORT = { R = "Raid Night ", C = '","', ["\5"] = "\5" }
  return {
    CompressString = function(bytes)
      return (bytes:gsub("\5", "\5\5"):gsub("Raid Night ", "\5R"):gsub('","', "\5C"))
    end,
    DecompressString = function(bytes)
      return (bytes:gsub("\5(.)", SHORT))
    end,
  }
end

function system.install()
  _G.RaidNightDB = nil
  _G.SlashCmdList = {}
  _G.Enum = {}
  _G.geterrorhandler = function()
    return function(err)
      table.insert(context.registry.errors, tostring(err))
    end
  end
  _G.issecretvalue = function(value)
    return value == context.SECRET
  end
  installPrint()
  _G.C_EncodingUtil = context.state.deflate and encodingUtil() or nil
end

return system
