---@meta
-- The test runner's globals (tools/test.lua) and the loader the tests use (tools/toc-files.lua). Written by hand.

---@param name string
---@param body fun()
function describe(name, body) end

---@param name string
---@param body fun()
function it(name, body) end

---@class Expectation
---@field toBe fun(expected: any)
---@field toEqual fun(expected: any)
---@field toBeTruthy fun()
---@field toBeFalsy fun()
---@field toBeNil fun()
---@field toContain fun(needle: any)

---@param actual any
---@return Expectation
function expect(actual) end

---@param files string[]
---@param ns table?
---@return table
function loadAddon(files, ns) end
