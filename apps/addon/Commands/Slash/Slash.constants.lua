-- What /rn help lists.
local _, ns = ...
---@class CommandsSlash
---@field HELP string[]
local Slash = ns.module("Commands.Slash")

Slash.HELP = {
  "/rn: open or close the window",
  "/rn plan: paste the raid plan from the site",
  "/rn report: copy tonight's report for the site",
  "/rn share: send the plan to the raid's addons (leader or assistant)",
  "/rn sort: put the raid into the planned groups for the next boss (leader or assistant)",
  "/rn finish: finish tonight's record, so the next pull starts a new one",
  "/rn auto: hand out every loot by itself, or only by your click again (master looter)",
  "/rn quiet: stop or start saying rolls and winners in raid chat",
  "/rn check: list what this game client lets the addon do",
  "/rn clear: forget the loaded plan",
  "/rn test: start or stop test mode, a pretend raid to try everything on alone",
}
