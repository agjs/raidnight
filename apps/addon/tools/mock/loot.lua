-- Items, the open loot window and master loot.
local context = require("mock.context")

local loot = {}

local function installItems()
  local state = context.state
  _G.C_Item = {
    GetItemInfo = function(item)
      local id = tonumber(item) or tonumber(tostring(item):match("item:(%d+)"))
      if state.uncached then
        return nil -- the client has not loaded the item yet
      end
      return "Item " .. tostring(id), nil, state.quality[id] or 4
    end,
    -- the game knows an item without loading it, unless a test says the item does not exist
    GetItemInfoInstant = function(item)
      local id = tonumber(item) or tonumber(tostring(item):match("item:(%d+)"))
      if not id or state.noSuchItem[id] then
        return nil
      end
      return id, "Armor", "Miscellaneous", "", 134400, 4, 0
    end,
    GetItemIconByID = function(id)
      return not state.noSuchItem[id] and 134400 or nil
    end,
  }
end

local function installWindow()
  local state = context.state
  _G.GetNumLootItems = function()
    return #state.loot
  end
  _G.GetLootSlotLink = function(slot)
    return state.loot[slot] or nil -- false is a slot that has been emptied
  end
  _G.GetLootSourceInfo = function()
    return state.lootSource
  end
  _G.GetLootSlotInfo = function(slot)
    local id = tonumber(tostring(state.loot[slot]):match("item:(%d+)"))
    return 134400, "Item", 1, nil, state.quality[id] or 4, false
  end
end

local function installMaster()
  local state, registry = context.state, context.registry
  _G.IsMasterLooter = function()
    return state.masterLooter
  end
  -- `state.candidates` is the names the game offers when they are not simply the raid's members
  local function candidateName(candidate)
    if state.candidates then
      return state.candidates[candidate]
    end
    local member = state.members[candidate]
    return member and member.name or nil
  end
  _G.GetMasterLootCandidate = function(_, candidate)
    return candidateName(candidate)
  end
  _G.GiveMasterLoot = function(slot, candidate)
    table.insert(registry.given, { link = state.loot[slot], to = candidateName(candidate) })
  end
end

function loot.install()
  installItems()
  installWindow()
  installMaster()
end

return loot
