-- What a ready check says about the raid. Pure.
local _, ns = ...
---@class FeaturesRecorder
local Recorder = ns.module("Features.Recorder")
---@type FeaturesPrep
local Prep = ns.module("Features.Prep")

-- One row per member who is online. `buffsOf(unit)` gives a unit's buff names.
-- Returns the rows, and whether any buff could be read at all.
---@param members RaidNightMember[]
---@param buffsOf fun(unit: string): string[]
---@return RaidNightPrepRow[] rows
---@return boolean readable
function Recorder.checkRows(members, buffsOf)
  local rows, readable = {}, false
  for i = 1, #members do
    local member = members[i]
    if member.online then
      local buffs = buffsOf(member.unit)
      if #buffs > 0 then
        readable = true
      end
      local prep = Prep.read(buffs)
      rows[#rows + 1] = { name = member.name, class = member.class, flask = prep.flask, food = prep.food }
    end
  end
  return rows, readable
end
