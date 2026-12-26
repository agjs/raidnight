-- Loading the addon the way the client does.
local events = require("mock.events")

local loader = {}

-- Load the addon in TOC order, exactly like the client, then tell it that it loaded.
function loader.loadToc(dir, name)
  local ns = {}
  local toc = assert(io.open(dir .. name .. ".toc"))
  for line in toc:lines() do
    if line ~= "" and not line:find("^#") then
      local chunk = assert(loadfile(dir .. line:gsub("\\", "/")))
      chunk(name, ns)
    end
  end
  toc:close()
  events.fire("ADDON_LOADED", name)
  return ns
end

return loader
