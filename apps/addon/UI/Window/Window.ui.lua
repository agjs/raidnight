-- Window: the addon's one window. Draws the blocks a view returns, and carries out the action of a clicked button.
-- Frames are made once and reused: a redraw changes text and positions, it never creates per-block frames again.
-- Nothing here runs while the window is hidden, and there is no OnUpdate handler.
--
-- This file is what other features call. Its parts: Window.frame, .tabs, .guide, .canvas, .blocks (with .roster
-- and .items) and .textpanel build the frames, .context reads what the views need, .actions carries out clicks.
local _, ns = ...
---@class UIWindow
local Window = ns.module("UI.Window")
---@type UIWindowStyle
local Style = ns.module("UI.Window.Style")
---@type UIWindowFrame
local Frame = ns.module("UI.Window.Frame")
---@type UIWindowTabs
local Tabs = ns.module("UI.Window.Tabs")
---@type UIWindowGuide
local Guide = ns.module("UI.Window.Guide")
---@type UIWindowCanvas
local Canvas = ns.module("UI.Window.Canvas")
---@type UIWindowMenu
local Menu = ns.module("UI.Window.Menu")
---@type UIWindowBlocks
local Blocks = ns.module("UI.Window.Blocks")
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

---@type ForeverFrame?
local frame
---@type RaidNightTab
local currentTab = "raid"

---@param id RaidNightTab|string|nil
---@param tabs RaidNightTabSpec[]|RaidNightShownTab[]
---@return boolean
local function isTab(id, tabs)
  for i = 1, #tabs do
    if tabs[i].id == id then
      return true
    end
  end
  return false
end

function Window.refresh()
  if not frame or not frame:IsShown() then
    return
  end
  local ctx = Context.read()
  local tabs = Views.tabs(ctx)
  if not isTab(currentTab, tabs) then
    currentTab = "raid" -- the tab went away: with test mode or its tour, or with the lead of the group
  end
  local tour = ctx.tour
  Frame.setStatus(Views.status(ctx))
  Tabs.show(tabs, currentTab, tour and tour.tab)
  local top = Style.HEADER + Guide.show(Views.guide(ctx))
  Canvas.setTop(top)
  TextPanel.setTop(top)
  if TextPanel.mode() then
    TextPanel.mark(tour ~= nil and tour.target == "closeText")
    Frame.fit(top - Style.HEADER + Style.PANEL_HEIGHT)
  else
    local room = Style.MAX_HEIGHT - top - Style.PAD
    Frame.fit(top - Style.HEADER + Blocks.draw(Views.build(currentTab, ctx), room))
  end
  if ctx.roll then
    -- a roll counts its seconds down: while one is going and the window is open, it is drawn once a second
    Scheduler.debounce("window-roll", 1, Window.refresh)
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
  Canvas.scrollToTop()
  Actions.closeText()
end

local function build()
  frame = Frame.create()
  Tabs.build(frame, pickTab)
  Guide.build(frame)
  Canvas.build(frame)
  Menu.build(frame)
  Blocks.build()
  TextPanel.build(frame)
  Frame.finish(frame, Window.refresh)
end

---@param tab RaidNightTab|string|nil
function Window.show(tab)
  if not frame then
    build()
  end
  ---@cast frame -? -- set above by `build`
  if isTab(tab, Views.TABS) then
    currentTab = tab --[[@as RaidNightTab]]
  end
  if TextPanel.mode() then
    TextPanel.close()
  end
  frame:Show()
  Window.refresh()
end

-- The plan and its next boss in one line, as under the window's title: for the minimap button's tooltip.
---@return string
function Window.statusLine()
  return Views.status(Context.read())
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
  Window.show()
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
  if open and Api.canLead() and #Desk.drops > 0 and (currentTab == "raid" or currentTab == "invites") then
    currentTab = "loot"
  end
end

-- The tour of test mode moved on: the window turns to the tab its step is about. A text box that a step opened
-- stays open. The tour's first step opens the window; after that, a window the player closed stays closed.
local function followTour()
  local tour = Context.read().tour
  if tour and tour.tab then
    currentTab = tour.tab
    if tour.step == 1 then
      if not frame then
        build()
      end
      ---@cast frame -?
      frame:Show()
    end
  end
  Window.refresh()
end

function Window.init()
  for _, topic in ipairs({ "plan", "session", "loot", "roster" }) do
    Events.subscribe(topic, refreshSoon)
  end
  Events.subscribe("loot", showDrops)
  Events.subscribe("tour", followTour)
end
