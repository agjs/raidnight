-- What the scenario tests share: the real addon loaded in TOC order against the mock client, the things a player
-- does to it, and what can be seen afterwards.
local fixtures = require("fixtures")
local mock = require("wow-mock")

local Helpers = {}

Helpers.shard = fixtures.link(17064, "Shard of the Scale")

function Helpers.start(initial)
  mock.install(initial)
  local ns = mock.loadToc("", "RaidNight")
  return ns
end

function Helpers.group()
  local members = fixtures.members()
  members[1].rank = 2 -- Brakk leads
  return members
end

function Helpers.planText(ns, change)
  local raw = fixtures.rawPlan()
  if change then
    change(raw)
  end
  return ns.module("Core.Codec").pack(raw)
end

function Helpers.pastePlan(ns, text)
  ns.module("UI.Window").showImport()
  local box = assert(mock.first("EditBox"))
  box:SetText(text or Helpers.planText(ns))
  mock.click("Read the plan")
end

function Helpers.noErrors()
  expect(mock.registry.errors).toEqual({})
end

function Helpers.said(text)
  for _, line in ipairs(mock.registry.said) do
    if line.text:find(text, 1, true) then
      return true
    end
  end
  return false
end

function Helpers.printed(text)
  for _, line in ipairs(mock.registry.printed) do
    if line:find(text, 1, true) then
      return true
    end
  end
  return false
end

-- A leader's raid night: buffs and the damage meter are there to be read, and the plan is pasted.
function Helpers.night()
  local ns = Helpers.start({
    members = Helpers.group(),
    buffs = { ["Brakk Stonehollow"] = { "Flask of the Titans", "Well Fed" }, ["Quill Greymantle"] = { "Well Fed" } },
    meter = {
      {
        name = "Chillhowl",
        dmg = { { "Quill Greymantle", 120000 }, { "Vexa Nightbloom", 150000 } },
        heal = { { "Mendra Thornwick", 90000 } },
      },
    },
  })
  Helpers.pastePlan(ns)
  return ns
end

-- A copy of a table with nothing shared, to compare the saved data before and after.
function Helpers.copy(value)
  if type(value) ~= "table" then
    return value
  end
  local out = {}
  for key, entry in pairs(value) do
    out[Helpers.copy(key)] = Helpers.copy(entry)
  end
  return out
end

-- What the addon did to the game that other players would notice: chat, addon messages, invites, group moves and
-- loot handed out, as one count.
function Helpers.reachedTheGame()
  local registry = mock.registry
  return #registry.said + #registry.sent + #registry.invited + #registry.moved + #registry.given
end

-- Does what the tour of test mode asks for: its own button when the game would act next, otherwise the one
-- button the window marks. A step that only waits needs nothing pressed. Then time passes, so sorting, rolls
-- and hand-overs finish. Returns false at the tour's last step.
function Helpers.followTour(ns)
  local tour = ns.module("Features.TestMode").tour()
  if not tour or tour.free or tour.final then
    return false
  end
  if tour.next then
    mock.click(tour.next)
  elseif tour.target then
    local marked = mock.marked()
    if #marked ~= 1 then
      error(#marked .. " buttons are marked at step " .. tour.step .. " of the tour", 2)
    end
    marked[1]:Click()
  end
  mock.advance(60)
  return true
end

-- What the window shows right now on a tab, as text: the guide of test mode first, when it is on.
function Helpers.tabText(ns, tab)
  local Views = ns.module("UI.Views")
  ns.module("UI.Window").show(tab)
  local ctx = ns.module("UI.Window.Context").read()
  return Views.guideText(Views.guide(ctx)) .. "\n" .. Views.text(Views.build(tab, ctx))
end

return Helpers
