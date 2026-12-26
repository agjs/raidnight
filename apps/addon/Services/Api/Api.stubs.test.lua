-- Shared by the Api tests: ns.withGlobals(globals, fn) runs fn with those game globals, then puts the old ones back.
-- A global that should be missing is given as false. The runner also loads this file on its own, without ns.
local _, ns = ...
if not ns then
  return
end

function ns.withGlobals(globals, fn)
  local before = {}
  for name, value in pairs(globals) do
    before[name] = rawget(_G, name)
    rawset(_G, name, value)
  end
  local ok, err = pcall(fn)
  for name in pairs(globals) do
    rawset(_G, name, before[name])
  end
  if not ok then
    error(err, 0)
  end
end
