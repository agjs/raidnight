local _, ns = ...
local Own = ns.module("Features.Loot")
local Dep1 = ns.module("Features.Plan.Current")
local Dep2 = ns.module("Plan")

function Own.run(value)
	return value
end
