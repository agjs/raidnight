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

return Helpers
