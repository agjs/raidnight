-- Namespace: module registry shared by every file through the addon's private `ns` table.
local addonName, ns = ...

ns.name = addonName
ns.version = "0.4.0"

---@type table<string, table>
local modules = {}

-- ns.module("Layer.Feature") returns the same table every time, so files can extend each other.
---@param name string
---@return table
function ns.module(name)
  local found = modules[name]
  if not found then
    found = {}
    modules[name] = found
  end
  return found
end
