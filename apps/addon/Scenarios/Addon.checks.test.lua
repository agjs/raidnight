-- Checks on the addon as a whole: its file list, its version, and that it calls only what the client has.
---@param path string
---@return string
local function read(path)
  local file = assert(io.open(path))
  local text = file:read("*a")
  file:close()
  return text
end

---@return string[] files
---@return string? version
local function tocFiles()
  local files, version = {}, nil
  for line in read("RaidNight.toc"):gmatch("[^\r\n]+") do
    if line:find("^## Version:") then
      version = line:match("^## Version:%s*(.-)%s*$")
    elseif not line:find("^#") and line ~= "" then
      files[#files + 1] = (line:gsub("\\", "/"))
    end
  end
  return files, version
end

describe("the addon's file list", function()
  local files, version = tocFiles()

  it("lists every file once, and every listed file exists", function()
    local seen = {}
    for _, path in ipairs(files) do
      expect(seen[path]).toBeNil()
      seen[path] = true
      expect(io.open(path) ~= nil).toBe(true)
    end
  end)

  it("lists every Lua file that is not a test", function()
    local listed = {}
    for _, path in ipairs(files) do
      listed[path] = true
    end
    local finder = assert(
      io.popen(
        'find . -name "*.lua" ! -name "*.test.lua" ! -path "./tools/*" ! -path "./types/*" ! -path "./vectors/*" '
          .. '! -path "./docs/*" ! -path "./dist/*" | sort'
      )
    )
    for path in finder:lines() do
      local relative = path:gsub("^%./", "")
      if not listed[relative] then
        error(relative .. " is not in RaidNight.toc, so the game would never load it")
      end
    end
    finder:close()
  end)

  it("never lists a test", function()
    for _, path in ipairs(files) do
      expect(path:find("%.test%.lua$")).toBeNil()
    end
  end)

  it("has the same version in the file list and in the code", function()
    local ns = loadAddon({ "Core/Namespace/Namespace.service.lua" })
    expect(version).toBe(ns.version)
  end)
end)

describe("Services/Api", function()
  local known = {}
  for _, name in ipairs(require("forever-functions")) do
    known[name] = true
  end
  local parts = {}
  local finder = assert(io.popen('find Services/Api -name "*.lua" ! -name "*.test.lua" | sort'))
  for path in finder:lines() do
    parts[#parts + 1] = read(path)
  end
  finder:close()
  local source = table.concat(parts, "\n"):gsub("%-%-[^\n]*", "")

  -- Lua's own functions, and game functions written in the game's Lua, which the export does not list.
  local NOT_IN_EXPORT = { time = true, pcall = true, tostring = true, tonumber = true, type = true }

  it("calls only functions the client has", function()
    local aliases = {}
    for alias, namespace in source:gmatch("local%s+([%w_]+)%s*=%s*(C_[%w_]+)") do
      aliases[alias] = namespace
    end
    local checked = 0
    ---@param name string
    local function check(name)
      checked = checked + 1
      if not known[name] and not NOT_IN_EXPORT[name] then
        error("Services/Api uses " .. name .. ", which the client's API export does not have")
      end
    end
    -- namespaced: C_Item.GetItemInfo, or item.GetItemInfo after `local item = C_Item`
    for namespace, method in source:gmatch("(C_[%w_]+)%.([%w_]+)") do
      check(namespace .. "." .. method)
    end
    for alias, method in source:gmatch("%f[%w_]([%w_]+)%.([%w_]+)") do
      if aliases[alias] then
        check(aliases[alias] .. "." .. method)
      end
    end
    -- globals passed to call(...) or pcall(...)
    for name in source:gmatch("%f[%w_]p?call%(([%a_][%w_]*)[,%)]") do
      if name ~= "fn" and not aliases[name] and name ~= "send" then
        check(name)
      end
    end
    expect(checked > 30).toBe(true)
  end)
end)
