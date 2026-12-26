-- Dependency-free test runner for the Raid Night addon (the same runner Forever Codex uses).
-- Runs on LuaJIT (Lua 5.1, same dialect as the WoW client). From apps/addon/:
--   luajit tools/test.lua            run every *.test.lua
--   luajit tools/test.lua Loot       only test files whose path contains "Loot"

-- tests load shared helpers (fixtures, the game mock) from tools/ with require
package.path = "tools/?.lua;" .. package.path

-- the addon's source folders, relative to apps/addon/ (Init.lua and the TOC hold no tests)
local SOURCE_FOLDERS = "Core Services Features UI Commands Scenarios"
local function out(line)
  io.write(line, "\n") -- not print: integration tests replace print with the game's chat mock
end
local ADDON_NAME = "RaidNight"
local filter = arg and arg[1]

local results = { passed = 0, failed = 0, failures = {} }
local stack = {}

-- ---------- expectations ----------

local function show(value)
  if type(value) == "string" then
    return string.format("%q", value)
  end
  if type(value) ~= "table" then
    return tostring(value)
  end
  local parts = {}
  for key, entry in pairs(value) do
    parts[#parts + 1] = tostring(key) .. "=" .. show(entry)
  end
  table.sort(parts)
  return "{" .. table.concat(parts, ", ") .. "}"
end

local function deepEqual(left, right)
  if left == right then
    return true
  end
  if type(left) ~= "table" or type(right) ~= "table" then
    return false
  end
  for key, value in pairs(left) do
    if not deepEqual(value, right[key]) then
      return false
    end
  end
  for key in pairs(right) do
    if left[key] == nil then
      return false
    end
  end
  return true
end

local function fail(message)
  error(message, 3) -- level 3: the test line that called the matcher
end

local function listHas(list, needle)
  for _, value in ipairs(list) do
    if deepEqual(value, needle) then
      return true
    end
  end
  return false
end

local function valueMatchers(actual)
  return {
    toBe = function(expected)
      if actual ~= expected then
        fail("expected " .. show(expected) .. ", got " .. show(actual))
      end
    end,
    toEqual = function(expected)
      if not deepEqual(actual, expected) then
        fail("expected " .. show(expected) .. ", got " .. show(actual))
      end
    end,
    toContain = function(needle)
      if type(actual) == "string" then
        if not actual:find(needle, 1, true) then
          fail(show(actual) .. " does not contain " .. show(needle))
        end
      elseif not listHas(actual, needle) then
        fail("list does not contain " .. show(needle))
      end
    end,
  }
end

local function addPresenceMatchers(matchers, actual)
  matchers.toBeTruthy = function()
    if not actual then
      fail("expected a truthy value, got " .. show(actual))
    end
  end
  matchers.toBeNil = function()
    if actual ~= nil then
      fail("expected nil, got " .. show(actual))
    end
  end
  matchers.toBeFalsy = function()
    if actual then
      fail("expected a falsy value, got " .. show(actual))
    end
  end
  return matchers
end

function expect(actual)
  return addPresenceMatchers(valueMatchers(actual), actual)
end

-- ---------- describe / it ----------

function describe(name, fn)
  stack[#stack + 1] = name
  fn()
  stack[#stack] = nil
end

local function recordFailure(title, err)
  results.failed = results.failed + 1
  results.failures[#results.failures + 1] = title .. "\n      " .. tostring(err)
end

function it(name, fn)
  local full = table.concat(stack, " > ") .. " > " .. name
  local ok, err = pcall(fn)
  if ok then
    results.passed = results.passed + 1
  else
    recordFailure(full, err)
  end
end

-- ---------- loading addon files like the client does ----------

-- loadAddon({ "Core/Namespace.lua", ... }, ns?) runs each file with (addonName, ns) and returns ns.
function loadAddon(files, ns)
  ns = ns or {}
  for _, rel in ipairs(files) do
    local chunk, err = loadfile(rel)
    if not chunk then
      error("cannot load " .. rel .. ": " .. tostring(err), 2)
    end
    chunk(ADDON_NAME, ns)
  end
  return ns
end

-- ---------- discover and run ----------

local function discover()
  local finder = assert(io.popen("find " .. SOURCE_FOLDERS .. ' -name "*.test.lua" | sort'))
  local files = {}
  for path in finder:lines() do
    if not filter or path:find(filter, 1, true) then
      files[#files + 1] = path
    end
  end
  finder:close()
  return files
end

local function runFile(path)
  local chunk, err = loadfile(path)
  if not chunk then
    recordFailure(path, err)
    return
  end
  local ok, runErr = pcall(chunk)
  if not ok then
    recordFailure(path .. " (load)", runErr)
  end
end

local function report(fileCount)
  for _, failure in ipairs(results.failures) do
    out("FAIL  " .. failure)
  end
  out(string.format("\n%d files, %d passed, %d failed", fileCount, results.passed, results.failed))
end

local files = discover()
for _, path in ipairs(files) do
  runFile(path)
end
report(#files)
os.exit(results.failed == 0 and 0 or 1)
