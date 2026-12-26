-- Prep: what a player brought to the pull, worked out from the names of their buffs. Pure.
--
-- Buff names are matched in English. In another language the check finds nothing and the report says nothing about
-- preparation, which is safer than guessing.
local _, ns = ...
---@class FeaturesPrep
local Prep = ns.module("Features.Prep")
---@type FeaturesPrepConstants
local Constants = ns.module("Features.Prep.constants")

---@param name string
---@param patterns string[]
---@return boolean
local function matches(name, patterns)
  for i = 1, #patterns do
    if name:find(patterns[i]) then
      return true
    end
  end
  return false
end

-- Prep.read({ "Flask of the Titans", "Well Fed", ... }) -> { flask = true, food = true }
---@param buffNames string[]
---@return {flask: boolean, food: boolean}
function Prep.read(buffNames)
  local result = { flask = false, food = false }
  for i = 1, #buffNames do
    local name = buffNames[i]
    if type(name) == "string" then
      name = name:lower()
      if not result.flask and matches(name, Constants.FLASK) then
        result.flask = true
      end
      if not result.food and matches(name, Constants.FOOD) then
        result.food = true
      end
    end
  end
  return result
end

-- One line for the raid leader after a ready check: who is missing what.
--   rows: { { name, flask = bool, food = bool }, ... }
-- Returns { noFlask = { names }, noFood = { names } }.
---@param rows RaidNightPrepRow[]
---@return {noFlask: string[], noFood: string[]}
function Prep.missing(rows)
  local result = { noFlask = {}, noFood = {} }
  for i = 1, #rows do
    local row = rows[i]
    if not row.flask then
      result.noFlask[#result.noFlask + 1] = row.name
    end
    if not row.food then
      result.noFood[#result.noFood + 1] = row.name
    end
  end
  return result
end
