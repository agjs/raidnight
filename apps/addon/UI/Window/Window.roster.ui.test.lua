local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors

---@param count integer
---@return table[] groups
local function groups(count)
  local out = {}
  for number = 1, count do
    out[number] = {
      number = number,
      seats = {
        { name = "Brakk Stonehollow", class = "WARRIOR" },
        { name = "Quill Greymantle", class = "WARLOCK", from = number + 1 },
      },
    }
  end
  return out
end

---@return table Blocks
local function open()
  local ns = start()
  SlashCmdList.RAIDNIGHT("")
  return ns.module("UI.Window.Blocks")
end

-- The boxes on screen, by the group number in their title.
---@return table<integer, table>
local function boxes()
  local out = {}
  for _, object in ipairs(mock.registry.frames) do
    local title = object._kind == "Frame" and object._shown and rawget(object, "title")
    local number = title and tonumber(tostring(rawget(title, "_text")):match("^Group (%d+)$"))
    if number then
      out[number] = object
    end
  end
  return out
end

describe("Window.roster", function()
  it("draws a group as a box with its players, and where a misplaced one sits now", function()
    open().draw({ { kind = "groups", groups = groups(2) } }, 400)
    expect(mock.texts("Group")).toEqual({ "Group 1", "Group 2" })
    expect(#mock.texts("Brakk Stonehollow")).toBe(2)
    expect(mock.texts("from")).toEqual({ "from 2", "from 3" })
    local box = boxes()[1]
    expect(rawget(box.seats[2].name, "_text")).toBe("|cff8787edQuill Greymantle|r")
    expect(rawget(box.seats[3].name, "_text")).toBe("")
    noErrors()
  end)

  it("puts two to four boxes in a row, and starts another row after the fourth", function()
    local Blocks = open()
    local two = Blocks.draw({ { kind = "groups", groups = groups(2) } }, 400)
    local width = boxes()[1]:GetWidth()
    expect(width).toBe((488 - 8) / 2)
    expect(select(4, boxes()[2]:GetPoint())).toBe(width + 8)
    local eight = Blocks.draw({ { kind = "groups", groups = groups(8) } }, 400)
    expect(boxes()[1]:GetWidth()).toBe((488 - 24) / 4)
    expect(eight).toBe(two * 2)
    expect(select(4, boxes()[5]:GetPoint())).toBe(0)
    expect(select(5, boxes()[5]:GetPoint())).toBe(-two)
    noErrors()
  end)

  it("shows first names when four boxes share the row, and full names when there is room", function()
    local Blocks = open()
    Blocks.draw({ { kind = "groups", groups = groups(3) } }, 400)
    expect(#mock.texts("Brakk Stonehollow")).toBe(3)
    Blocks.draw({ { kind = "groups", groups = groups(4) } }, 400)
    expect(#mock.texts("Brakk Stonehollow")).toBe(0)
    expect(mock.texts("Brakk")).toEqual({ "Brakk", "Brakk", "Brakk", "Brakk" })
    noErrors()
  end)

  it("leaves out a group nobody sits in, and reuses its boxes on the next draw", function()
    local Blocks = open()
    local list = groups(3)
    list[2].seats = {}
    Blocks.draw({ { kind = "groups", groups = list } }, 400)
    expect(mock.texts("Group")).toEqual({ "Group 1", "Group 3" })
    local made = #mock.registry.frames
    Blocks.draw({ { kind = "groups", groups = groups(1) } }, 400)
    expect(#mock.registry.frames).toBe(made)
    expect(mock.texts("Group")).toEqual({ "Group 1" })
    noErrors()
  end)
end)
