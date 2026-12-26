-- The report's list of people. Pure.
local _, ns = ...
---@class FeaturesReportPeople
local People = ns.module("Features.Report.People")
---@type FeaturesPlan
local Plan = ns.module("Features.Plan")

-- The site's character id for a name, when the plan has that character.
---@param plan RaidNightPlan?
---@param index RaidNightPlanIndex?
---@param name string
---@return string?
local function siteId(plan, index, name)
  if not plan or not index then
    return nil
  end
  local number = Plan.find(index, name)
  return number and plan.players[number].id
end

-- People.build(session, plan or nil, index or nil) -> the people, and { [key] = person number }.
---@param session RaidNightSession
---@param plan RaidNightPlan?
---@param index RaidNightPlanIndex?
---@return RaidNightReportPerson[] people
---@return table<string, integer> numberOf
function People.build(session, plan, index)
  local people, numberOf = {}, {}
  for i = 1, #session.order do
    local key = session.order[i]
    local person = session.people[key]
    local entry = { n = person.name, c = person.class, first = person.first, last = person.last }
    entry.id = siteId(plan, index, person.name)
    people[i] = entry
    numberOf[key] = i
  end
  return people, numberOf
end
