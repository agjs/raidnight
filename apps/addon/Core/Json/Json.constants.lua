local _, ns = ...
---@class CoreJson
---@field MAX_DEPTH integer
---@field ESCAPES table<string, string>
---@field UNESCAPES table<string, string>
local Json = ns.module("Core.Json")

-- How deep lists and maps may sit inside one another, in both directions.
Json.MAX_DEPTH = 24

Json.ESCAPES =
  { ['"'] = '\\"', ["\\"] = "\\\\", ["\b"] = "\\b", ["\f"] = "\\f", ["\n"] = "\\n", ["\r"] = "\\r", ["\t"] = "\\t" }

Json.UNESCAPES = { ['"'] = '"', ["\\"] = "\\", ["/"] = "/", b = "\b", f = "\f", n = "\n", r = "\r", t = "\t" }
