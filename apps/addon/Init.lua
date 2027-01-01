-- Init: wires everything once the addon and its saved data are loaded. Each part starts on its own, so one part
-- failing in a future client does not take the others with it.
local _, ns = ...
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreStore
local Store = ns.module("Core.Store")
---@type CoreText
local Text = ns.module("Core.Text")

local PARTS = {
  "Features.Recorder",
  "Features.LootDesk",
  "Features.Sync",
  "Features.Tooltip",
  "Features.Groups",
  "Features.TestMode",
  "UI.Window",
  "UI.Minimap",
}

Events.on("ADDON_LOADED", function(_, name)
  if name ~= ns.name then
    return
  end
  Store.load(ns.module("Features.Plan").read)
  ns.module("Features.PlanInUse").restore()
  -- the command first, so it exists even if a later step fails
  ns.module("Commands.Slash").init()
  for i = 1, #PARTS do
    local ok, err = pcall(ns.module(PARTS[i]).init)
    if not ok and geterrorhandler then
      geterrorhandler()(err)
    end
  end
  Text.say("version " .. ns.version .. " loaded. Type /rn to open, /rn help for more.")
  if Store.readOnly then
    Text.say(
      "Your saved Raid Night data is from a newer version. It is left alone, and nothing is saved until you update."
    )
  end
end)
