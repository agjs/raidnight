-- Slash: /raidnight and /rn.
local _, ns = ...
---@class CommandsSlash
local Slash = ns.module("Commands.Slash")
---@type CoreText
local Text = ns.module("Core.Text")
---@type CoreStore
local Store = ns.module("Core.Store")

---@param ok any
---@param message? string
local function say(ok, message)
  if not ok and message then
    Text.say(message)
  end
end

---@type table<string, fun()>
local COMMANDS = {
  [""] = function()
    ns.module("UI.Window").toggle()
  end,
  plan = function()
    ns.module("UI.Window").showImport()
  end,
  report = function()
    ns.module("UI.Window").showExport()
  end,
  share = function()
    local ok, err = ns.module("Features.Sync").share()
    say(ok, err)
    if ok then
      Text.say("Sending the plan to the raid.")
    end
  end,
  sort = function()
    local Current = ns.module("Features.PlanInUse")
    local boss = Current.plan
      and ns.module("UI.Views").nextBoss(Current.plan, Current.index, ns.module("Core.Store").lastSession())
    if not Current.plan then
      Text.say("There is no raid plan yet.")
    elseif not boss then
      Text.say("All bosses are down.")
    else
      say(ns.module("Features.Groups").sort(boss))
    end
  end,
  finish = function()
    ns.module("Features.Recorder").finish()
    Text.say("This raid night is finished. /rn report still gives its report.")
  end,
  auto = function()
    local on = not Store.setting("autoLoot")
    ns.module("Features.LootDesk").setAuto(on)
    Text.say(
      on and "Automatic hand-out is on: every loot you open as master looter is handed out by itself."
        or "Automatic hand-out is off: loot waits for your click on Hand out this loot."
    )
  end,
  quiet = function()
    local on = not Store.setting("announce")
    Store.set("announce", on)
    Text.say(
      on and "Rolls and winners are said in raid chat again." or "Rolls and winners are no longer said in raid chat."
    )
  end,
  check = function()
    Text.say("version " .. ns.version .. ". What this game client offers:")
    local rows = ns.module("Services.Api").diagnose()
    for i = 1, #rows do
      local row = rows[i]
      local mark = row.ok and Text.color("green", "yes") or Text.color("red", "no")
      print("  " .. row.what .. ": " .. mark .. (row.note and (" (" .. tostring(row.note) .. ")") or ""))
    end
  end,
  clear = function()
    ns.module("Features.PlanInUse").clear()
    Text.say("The plan is forgotten.")
  end,
  test = function()
    local TestMode = ns.module("Features.TestMode")
    local ok, err = TestMode.toggle()
    say(ok, err)
    if TestMode.on() then
      ns.module("UI.Window").show("test")
    else
      ns.module("UI.Window").refresh()
    end
  end,
  help = function()
    Text.say("version " .. ns.version)
    for i = 1, #Slash.HELP do
      print("  " .. Slash.HELP[i])
    end
  end,
}

-- Runs one command line ("plan", "report", ...). Unknown words show the help.
---@param input? string
function Slash.run(input)
  local word = Text.trim(input or ""):lower():match("^(%S*)")
  local command = COMMANDS[word] or COMMANDS.help
  command()
end

function Slash.init()
  SLASH_RAIDNIGHT1 = "/raidnight"
  SLASH_RAIDNIGHT2 = "/rn"
  SlashCmdList["RAIDNIGHT"] = Slash.run
end
