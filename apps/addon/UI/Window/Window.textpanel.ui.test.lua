local mock = require("wow-mock")
local scenarios = require("scenarios")
local start = scenarios.start
local noErrors = scenarios.noErrors
local night = scenarios.night

---@return table edge one of the lines around the text box
local function boxEdge()
  local box
  for _, object in ipairs(mock.registry.frames) do
    if object._kind == "ScrollFrame" then
      box = object -- the second scroll frame: the first is the canvas
    end
  end
  for _, object in ipairs(mock.registry.frames) do
    if object._kind == "Texture" and object._parent == box and object._height == 1 then
      return object
    end
  end
  error("the text box has no line around it")
end

describe("Window.textpanel", function()
  it("closes on Escape in the text box", function()
    local ns = start()
    ns.module("UI.Window").showImport()
    local box = assert(mock.first("EditBox"))
    box:GetScript("OnEscapePressed")(box)
    expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
    noErrors()
  end)

  it("closes with Cancel and shows the view again", function()
    local ns = start()
    ns.module("UI.Window").showImport()
    mock.click("Cancel")
    expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
    expect(mock.hasButton("Paste the raid plan")).toBe(true)
    noErrors()
  end)

  it("says in one line what to do, and says what the box is for while it is empty", function()
    local ns = start()
    ns.module("UI.Window").showImport()
    expect(mock.shows("Press Ctrl+V to paste the plan from the raid's page.")).toBe(true)
    expect(mock.shows("The text shows here once you paste it.")).toBe(true)
    expect(mock.button("Read the plan").style).toBe("primary")
    expect(mock.button("Cancel").style).toBe("quiet")
    mock.first("EditBox"):SetText("RN1:something")
    expect(mock.shows("The text shows here once you paste it.")).toBe(false)
    noErrors()
  end)

  it("shows with a brass line that the box has the keyboard", function()
    local ns = start()
    ns.module("UI.Window").showImport()
    local box, edge = assert(mock.first("EditBox")), boxEdge()
    expect(box:HasFocus()).toBe(true)
    expect(edge._set.SetColorTexture).toEqual({ n = 4, 0.83, 0.70, 0.42, 1 })
    box:ClearFocus()
    expect(edge._set.SetColorTexture).toEqual({ n = 4, 0.83, 0.70, 0.42, 0.32 })
    mock.first("EditBox"):GetParent():GetScript("OnMouseDown")()
    expect(box:HasFocus()).toBe(true)
    noErrors()
  end)

  it("says in red what is wrong with a pasted text, and stays open", function()
    local ns = start()
    ns.module("UI.Window").showImport()
    mock.first("EditBox"):SetText("this is not a plan")
    mock.click("Read the plan")
    expect(ns.module("UI.Window.TextPanel").mode()).toBe("import")
    local hint
    for _, object in ipairs(mock.registry.frames) do
      local text = object._kind == "FontString" and rawget(object, "_text")
      hint = hint or (text and text:find("^|cffe58f7a") and text)
    end
    expect(hint ~= nil).toBe(true)
    noErrors()
  end)

  it("shows a report selected and ready to copy, with one button to leave", function()
    local ns = night()
    mock.fire("READY_CHECK_FINISHED", false)
    ns.module("UI.Window").showExport()
    local box = assert(mock.first("EditBox"))
    expect(box:GetText():find("^RN1:")).toBe(1)
    expect(box._set.HighlightText ~= nil).toBe(true)
    expect(mock.shows("Press Ctrl+C to copy, then paste it on the raid's page.")).toBe(true)
    expect(mock.hasButton("Cancel")).toBe(false)
    mock.click("Done")
    expect(ns.module("UI.Window.TextPanel").mode()).toBeNil()
    expect(mock.hasButton("Copy the report")).toBe(true)
    noErrors()
  end)
end)
