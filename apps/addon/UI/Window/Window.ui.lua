-- Window: the addon's one window. Draws the rows a view returns, and carries out the action of a clicked row.
-- Frames are made once and reused: a redraw changes text and positions, it never creates per-row frames again.
-- Nothing here runs while the window is hidden, and there is no OnUpdate handler.
--
-- This file is what other features call. Its parts: Window.frame, .tabs, .rows and .textpanel build the frames,
-- .context reads what the views need, .actions carries out clicks.
local _, ns = ...
---@class UIWindow
local Window = ns.module("UI.Window")
---@type UIWindowFrame
local Frame = ns.module("UI.Window.Frame")
---@type UIWindowTabs
local Tabs = ns.module("UI.Window.Tabs")
---@type UIWindowRows
local Rows = ns.module("UI.Window.Rows")
---@type UIWindowTextPanel
local TextPanel = ns.module("UI.Window.TextPanel")
---@type UIWindowContext
local Context = ns.module("UI.Window.Context")
---@type UIWindowActions
local Actions = ns.module("UI.Window.Actions")
---@type UIViews
local Views = ns.module("UI.Views")
---@type ServicesApi
local Api = ns.module("Services.Api")
---@type CoreEvents
local Events = ns.module("Core.Events")
---@type CoreScheduler
local Scheduler = ns.module("Core.Scheduler")
---@type FeaturesLootDesk
local Desk = ns.module("Features.LootDesk")
---@type FeaturesTestMode
local TestMode = ns.module("Features.TestMode")

---@type ForeverFrame?
local frame
---@type RaidNightTab
local currentTab = "raid"

function Window.refresh()
  if not frame or not frame:IsShown() then
    return
  end
  local testing = TestMode.on()
  if currentTab == "test" and not testing then
    currentTab = "raid" -- the Test tab went away with test mode
  end
  Frame.markTesting(testing)
  Tabs.mark(currentTab, testing)
  if not TextPanel.mode() then
    Rows.draw(Views.build(currentTab, Context.read()))
  end
end

local function refreshSoon()
  if frame and frame:IsShown() then
    Scheduler.debounce("window", 0.1, Window.refresh)
  end
end

---@param id RaidNightTab
local function pickTab(id)
  currentTab = id
  if TextPanel.mode() then
    TextPanel.close()
  end
  Rows.scrollToTop()
  Window.refresh()
end

local function build()
  frame = Frame.create()
  Tabs.build(frame, pickTab)
  Rows.build(frame)
  TextPanel.build(frame)
  Frame.finish(frame, Window.refresh)
end

---@param tab RaidNightTab?
function Window.show(tab)
  if not frame then
    build()
  end
  ---@cast frame -? -- set above by `build`
  if tab and Views[tab] then
    currentTab = tab
  end
  if TextPanel.mode() then
    TextPanel.close()
  end
  frame:Show()
  Window.refresh()
end

function Window.toggle()
  if frame and frame:IsShown() then
    frame:Hide()
  else
    Window.show()
  end
end

-- Opens the window on the box where a plan is pasted.
function Window.showImport()
  Window.show("raid")
  Actions.run({ type = "import" })
end

-- Opens the window on the report text, ready to copy.
function Window.showExport()
  Window.show("report")
  Actions.run({ type = "export" })
end

-- Drops just arrived: bring a leader straight to them.
local function showDrops()
  local open = frame and frame:IsShown() and not TextPanel.mode()
  if open and Api.canLead() and #Desk.drops > 0 and currentTab == "raid" then
    currentTab = "loot"
  end
end

function Window.init()
  for _, topic in ipairs({ "plan", "session", "loot", "roster" }) do
    Events.subscribe(topic, refreshSoon)
  end
  Events.subscribe("loot", showDrops)
end
