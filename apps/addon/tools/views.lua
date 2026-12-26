-- Helpers shared by the view tests: the files a view needs, the context a view is given, and what can be clicked.
local fixtures = require("fixtures")

local Helpers = {}

Helpers.FILES =
  require("toc-files")({ "Core/Namespace/", "Core/Text/", "Features/Plan/", "Features/Session/", "UI/Views/" })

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

function Helpers.actions(rows)
  local out = {}
  for i = 1, #rows do
    if rows[i].kind == "action" then
      out[#out + 1] = rows[i].action.type
    end
  end
  return out
end

return Helpers
