-- What a click does: the action of a row, and the two buttons under the text box.
local _, ns = ...
---@class UIWindow
local Window = ns.module("UI.Window")
---@class UIWindowActions
local Actions = ns.module("UI.Window.Actions")
---@type UIWindowTextPanel
local TextPanel = ns.module("UI.Window.TextPanel")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreText
local Text = ns.module("Core.Text")
---@type FeaturesPlanInUse
local Current = ns.module("Features.PlanInUse")
---@type FeaturesRecorder
local Recorder = ns.module("Features.Recorder")
---@type FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@type FeaturesSync
local Sync = ns.module("Features.Sync")
---@type FeaturesGroups
local Groups = ns.module("Features.Groups")
---@type FeaturesTestMode
local TestMode = ns.module("Features.TestMode")

---@param ok boolean
---@param message string?
local function result(ok, message)
  if not ok and message then
    Text.say(message)
  end
end

---@type table<RaidNightActionType, function>
local HANDLERS = {
  import = function()
    TextPanel.open("import", "", "Paste the text from the raid's page here (Ctrl+V).", "Read the plan")
  end,
  export = function()
    local text, err = Window.reportText()
    if not text then
      Text.say(err --[[@as string]])
      return
    end
    local hint = TestMode.on() and "A test record: do not paste it on the site."
      or "Press Ctrl+C to copy, then paste it on the raid's page."
    TextPanel.open("export", text, hint, "Done")
  end,
  share = function()
    local ok, err = Sync.share()
    result(ok, err)
    if ok then
      Text.say("Sending the plan to the raid.")
    end
  end,
  ---@param action RaidNightInviteAction
  invite = function(action)
    local asked = {}
    for i = 1, #action.names do
      if Api.invite(action.names[i]) then
        asked[#asked + 1] = action.names[i]
      end
    end
    if #asked > 0 then
      Text.say("Asked the game to invite " .. Text.list(asked) .. ". Its own messages say who got one.")
    else
      Text.say("The game did not take the invites. Invite the players by hand.")
    end
  end,
  ---@param action RaidNightSayAction
  say = function(action)
    Api.sayToGroup(action.text)
  end,
  ---@param action RaidNightSortAction
  sort = function(action)
    result(Groups.sort(action.boss))
  end,
  ---@param action RaidNightItemAction
  roll = function(action)
    result(Desk.start(action.item))
  end,
  finishRoll = function()
    Desk.finishNow()
  end,
  ---@param action RaidNightItemAction
  give = function(action)
    result(Desk.give(action.item))
  end,
  handOut = function()
    result(Desk.handOut())
  end,
  finish = function()
    Recorder.finish()
    Text.say("This raid night is finished. Its report stays on the Report tab.")
  end,
  ---@param action RaidNightTestAction
  test = function(action)
    TestMode.run(action.step)
  end,
}

-- Carries out a row's action and redraws. A row without one (`false`) does nothing.
---@param action RaidNightAction|false|nil
function Actions.run(action)
  local handler = action and HANDLERS[action.type]
  if handler then
    -- a handler means there is an action, and `type` picks the handler that takes its subclass
    handler(action --[[@as any]])
    Window.refresh()
  end
end

local function readPastedPlan()
  local plan, err = Current.importText(TextPanel.text())
  if not plan then
    TextPanel.setHint(Text.color("red", err))
    return
  end
  TextPanel.close()
  Text.say("Plan for " .. plan.raid.name .. " loaded: " .. Text.plural(#plan.players, "player") .. ".")
end

function Actions.confirmText()
  if TextPanel.mode() == "import" then
    readPastedPlan()
  else
    TextPanel.close()
  end
  Window.refresh()
end

function Actions.cancelText()
  TextPanel.close()
  Window.refresh()
end
