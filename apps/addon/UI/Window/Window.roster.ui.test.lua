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
    local number = title and tonumber(tostring(rawget(title, "_text")):match("^GROUP (%d+)$"))
    if number then
      out[number] = object
    end
  end
  return out
end

describe("Window.roster", function()
  it("draws a group as a box with its players, how full it is, and where a misplaced one sits now", function()
    open().draw({ { kind = "groups", groups = groups(2) } }, 400)
    expect(mock.texts("Group")).toEqual({ "GROUP 1", "GROUP 2" })
    expect(mock.texts("of 5")).toEqual({ "2 of 5", "2 of 5" })
    expect(#mock.texts("Brakk Stonehollow")).toBe(2)
    expect(mock.texts("from")).toEqual({ "from 2", "from 3" })
    local box = boxes()[1]
    expect(rawget(box.seats[2].name, "_text")).toBe("|cff8787edQuill Greymantle|r")
    expect(rawget(box.seats[3].name, "_text")).toBe("")
    expect(box.seats[2].pill:IsShown()).toBe(true)
    expect(box.seats[1].pill:IsShown()).toBe(false)
    noErrors()
  end)

  it("puts two boxes in a row, and starts another row after the second", function()
    local Blocks = open()
    local two = Blocks.draw({ { kind = "groups", groups = groups(2) } }, 400)
    local width = boxes()[1]:GetWidth()
    expect(width).toBe((520 - 8) / 2)
    expect(select(4, boxes()[2]:GetPoint())).toBe(width + 8)
    local four = Blocks.draw({ { kind = "groups", groups = groups(4) } }, 400)
    expect(boxes()[3]:GetWidth()).toBe(width)
    expect(four > two).toBe(true)
    expect(select(4, boxes()[3]:GetPoint())).toBe(0)
    expect(select(5, boxes()[3]:GetPoint())).toBe(-(boxes()[1]:GetHeight() + 8))
    noErrors()
  end)

  it("shows the picture of a player's role, and marks the player's own seat with a gold plaque", function()
    local list = groups(1)
    list[1].seats[1].role, list[1].seats[1].you = "tank", true
    open().draw({ { kind = "groups", groups = list } }, 400)
    local seat = boxes()[1].seats[1]
    expect(seat.role:IsShown()).toBe(true)
    expect(seat.role._set.SetTexture[1]).toContain("role-tank.tga")
    expect(seat.pill.label:GetText()).toBe("You")
    expect(seat.pill.label._set.SetShadowOffset).toEqual({ n = 2, 0, 0 }) -- dark words on gold have no shadow
    expect(boxes()[1].seats[2].role:IsShown()).toBe(false)
    noErrors()
  end)

  it("makes the boxes of a row as high as the fuller one needs, and an empty group low", function()
    local Blocks = open()
    local list = groups(3)
    list[2].seats = {}
    list[3].seats = {}
    Blocks.draw({ { kind = "groups", groups = list } }, 400)
    expect(mock.texts("Group")).toEqual({ "GROUP 1", "GROUP 2", "GROUP 3" })
    expect(boxes()[2]:GetHeight()).toBe(boxes()[1]:GetHeight())
    expect(boxes()[3]:GetHeight() < boxes()[1]:GetHeight()).toBe(true)
    expect(mock.texts("0 of 5")).toEqual({ "0 of 5", "0 of 5" })
    local made = #mock.registry.frames
    Blocks.draw({ { kind = "groups", groups = groups(1) } }, 400)
    expect(#mock.registry.frames).toBe(made) -- the boxes are used again
    expect(mock.texts("Group")).toEqual({ "GROUP 1" })
    noErrors()
  end)
end)
