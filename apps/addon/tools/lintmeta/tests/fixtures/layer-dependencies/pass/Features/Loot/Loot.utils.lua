local _, ns = ...
local Own = ns.module("Features.Loot")
local Dep1 = ns.module("Core.Text")
local Dep2 = ns.module("Features.Plan")
local Dep3 = ns.module("Features.Loot.Desk")

function Own.run(value)
	return value
end
