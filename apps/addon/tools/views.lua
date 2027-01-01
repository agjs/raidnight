-- Helpers shared by the view tests: the files a view needs, the context a view is given, and what can be clicked.
local fixtures = require("fixtures")

local Helpers = {}

Helpers.FILES = require("toc-files")({
  "Core/Namespace/",
  "Core/Text/",
  "Features/Bosses/",
  "Features/Plan/",
  "Features/Session/",
  "Features/Loot/",
  "Features/Groups/Groups.constants",
  "Features/Groups/Groups.wanted",
  "UI/Views/",
})

-- A leader's context in a full raid; `overrides` replaces any field.
function Helpers.context(ns, overrides)
  local Plan = ns.module("Features.Plan")
  local plan = Plan.read(fixtures.rawPlan())
  local ctx = {
    plan = plan,
    index = Plan.index(plan),
    from = "site",
    members = fixtures.members(),
    inGroup = true,
    canLead = true,
    canGive = false,
    drops = {},
    results = {},
    version = "0.1.0",
    info = function()
      return { reserved = {} }
    end,
    receiver = function()
      return nil
    end,
  }
  for key, value in pairs(overrides or {}) do
    ctx[key] = value
  end
  return ctx
end

-- Every button of some blocks, in the order a player meets them: a panel's own, then those of its rows.
local function buttons(blocks, out)
  out = out or {}
  for _, block in ipairs(blocks) do
    out[#out + 1] = block.button
    for _, button in ipairs(block.buttons or {}) do
      out[#out + 1] = button
    end
    buttons(block.rows or {}, out)
  end
  return out
end

-- The actions of the buttons a player can press, in order. A button that is switched off is left out.
function Helpers.actions(blocks)
  local out = {}
  for _, button in ipairs(buttons(blocks)) do
    if not button.disabled then
      out[#out + 1] = button.action.type
    end
  end
  return out
end

-- The button of some blocks whose text is `text`, or nil.
function Helpers.button(blocks, text)
  for _, button in ipairs(buttons(blocks)) do
    if button.text == text then
      return button
    end
  end
  return nil
end

return Helpers
