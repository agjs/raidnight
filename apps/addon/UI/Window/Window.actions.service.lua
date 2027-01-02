-- What a click does: the action of a button, and the two buttons under the text box.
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
---@type UIWindowContext
local Context = ns.module("UI.Window.Context")
---@type FeaturesBosses
local Bosses = ns.module("Features.Bosses")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type CoreStore
local Store = ns.module("Core.Store")

---@param ok boolean
---@param message string?
local function result(ok, message)
  if not ok and message then
    Text.say(message)
  end
end

-- Asks the game to invite these players, and says whom it was asked for.
---@param names string[]
local function invite(names)
  local asked = {}
  for i = 1, #names do
    if Api.invite(names[i]) then
      asked[#asked + 1] = names[i]
    end
  end
  if #asked > 0 then
    Text.say("Asked the game to invite " .. Text.list(asked) .. ". Its own messages say who got one.")
  else
    Text.say("The game did not take the invites. Invite the players by hand.")
  end
end

-- Says the strategy of a boss in the group's chat, one line for each role. The game takes no chat from addons
-- during a boss fight.
---@param id string
local function shareBoss(id)
  if Api.chatIsLocked() then
    Text.say("The game takes no chat from addons during a boss fight. Share the strategy before the pull.")
    return
  end
  for _, line in ipairs(Bosses.chatLines(id)) do
    if not Api.sayToGroup(line) then
      Text.say("The game did not take the strategy. Try again in a moment.")
      return
    end
  end
end

-- What the guide of test mode asks for.
---@type table<RaidNightTourMove, fun()>
local TOUR = {
  start = function()
    result(TestMode.enter())
  end,
  next = TestMode.tourNext,
  explore = function()
    TestMode.explore()
    Window.show("test")
  end,
  restart = TestMode.restartTour,
  leave = function()
    TestMode.leave()
  end,
}

---@type table<RaidNightActionType, function>
local HANDLERS = {
  import = function()
    TextPanel.open("import", "", "Press Ctrl+V to paste the plan from the raid's page.", "Read the plan")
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
    invite(action.names)
  end,
  ---@param action RaidNightNameAction
  inviteOne = function(action)
    invite({ action.name })
  end,
  ---@param action RaidNightNameAction
  skip = function(action)
    Current.setSkipped(action.name, true)
  end,
  ---@param action RaidNightNameAction
  unskip = function(action)
    Current.setSkipped(action.name, false)
  end,
  ---@param action RaidNightPageAction
  page = function(action)
    Context.page(action.list, action.by)
  end,
  -- the desk's own switch also starts or stops handing out; the others are only remembered
  ---@param action RaidNightSettingAction
  setting = function(action)
    if action.key == "autoLoot" then
      Desk.setAuto(action.value == true)
    else
      Store.set(action.key, action.value)
    end
  end,
  cancelRoll = function()
    result(Desk.cancelRoll())
  end,
  -- the player's own /roll, by a button: the game says the result in chat like any other roll
  ---@param action RaidNightRollMineAction
  rollMine = function(action)
    if not Api.roll(action.high) then
      Text.say("The game did not take the roll. Type /roll " .. (action.high < 100 and action.high or "") .. ".")
    end
  end,
  ---@param action RaidNightPickAction
  pick = function(action)
    Context.pick(action.item)
  end,
  -- to the raid member the leader picked, or without a name to the leader
  ---@param action RaidNightGiveToAction
  giveTo = function(action)
    if action.name then
      result(Desk.giveTo(action.item, action.name))
    else
      result(Desk.giveToMe(action.item))
    end
    Context.pick(nil)
  end,
  giveAllToMe = function()
    local _, problem = Desk.giveLesserToMe()
    if problem then
      Text.say(problem)
    end
  end,
  ---@param action RaidNightSayAction
  say = function(action)
    Api.sayToGroup(action.text)
  end,
  ---@param action RaidNightRaidPageAction
  raidPage = function(action)
    Context.openRaidPage(action.page)
    Canvas.scrollToTop()
  end,
  ---@param action RaidNightBossAction
  boss = function(action)
    Context.pickBoss(action.boss, action.at)
    Canvas.scrollToTop()
  end,
  ---@param action RaidNightShareBossAction
  shareBoss = function(action)
    shareBoss(action.boss)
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
  ---@param action RaidNightTourAction
  tour = function(action)
    local move = TOUR[action.move]
    if move then
      move()
    end
  end,
}

-- Carries out a button's action and redraws. A button without one (`false`) does nothing. The tour of test mode
-- hears what was done, so a step that asked for it can end.
---@param action RaidNightAction|false|nil
function Actions.run(action)
  local handler = action and HANDLERS[action.type]
  if handler and action then
    -- `type` picks the handler that takes the action's subclass
    handler(action --[[@as any]])
    TestMode.acted(action.type)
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
    Actions.closeText()
    return
  end
  Window.refresh()
end

-- Leaves the text box, however that came about: its buttons, Escape, or a click on a tab.
function Actions.closeText()
  if TextPanel.mode() then
    TextPanel.close()
    TestMode.acted("closeText")
  end
  Window.refresh()
end

Actions.cancelText = Actions.closeText
