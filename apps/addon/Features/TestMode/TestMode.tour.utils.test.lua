local ns = loadAddon({ "Core/Namespace/Namespace.service.lua", "Features/TestMode/TestMode.tour.utils.lua" })
local Tour = ns.module("Features.TestMode.Tour")

describe("the tour's steps", function()
  it("follow a raid night: the raid, its groups, the boss, the loot, the report", function()
    local ids = {}
    for index, step in ipairs(Tour.STEPS) do
      ids[index] = step.id
    end
    expect(ids).toEqual({ "plan", "sort", "sorted", "killed", "loot", "rolls", "given", "report", "copy", "end" })
  end)

  it("say one sentence each that fits one line of the window", function()
    for _, step in ipairs(Tour.STEPS) do
      expect(#step.text <= 70).toBe(true)
      expect(step.text:find("%.$") ~= nil).toBe(true)
      expect(step.text:find("\n", 1, true)).toBeNil()
      expect(#(step.next or "") <= 22).toBe(true)
    end
    expect(#Tour.FREE_TEXT <= 70).toBe(true)
  end)

  it("end by the guide's button, by a button of the window, or by waiting: never by two of them", function()
    local waiting = {}
    for _, step in ipairs(Tour.STEPS) do
      expect(step.next == nil or step.target == nil).toBe(true)
      if not step.next and not step.target and not step.final then
        waiting[#waiting + 1] = step.id
      end
      if step.target then
        expect(step.text:find("Press ", 1, true) ~= nil).toBe(true) -- the sentence names the button
      end
    end
    expect(waiting).toEqual({ "rolls" })
    expect(Tour.STEPS[#Tour.STEPS].final).toBe(true)
  end)

  it("name the tab each step is about", function()
    local tabs = {}
    for index, step in ipairs(Tour.STEPS) do
      tabs[index] = step.tab
    end
    expect(tabs).toEqual({ "raid", "raid", "raid", "raid", "loot", "loot", "loot", "report", "report", "report" })
  end)
end)

describe("Tour.guide", function()
  it("gives the window the step's sentence, where it stands and what ends it", function()
    expect(Tour.guide(1, false)).toEqual({
      free = false,
      text = "This is your raid, with players still missing.",
      step = 1,
      of = 10,
      tab = "raid",
      next = "Next: they join",
      final = false,
    })
    expect(Tour.guide(2, false).target).toBe("sort")
    expect(Tour.guide(10, false).final).toBe(true)
    expect(Tour.guide(99, false).step).toBe(10)
  end)

  it("gives no step while the player explores freely", function()
    expect(Tour.guide(3, true)).toEqual({ free = true, text = Tour.FREE_TEXT })
  end)
end)
