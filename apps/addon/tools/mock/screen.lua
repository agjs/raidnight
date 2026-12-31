-- What a test sees on screen and does to it: finding interface objects and clicking buttons.
local context = require("mock.context")
local metrics = require("mock.metrics")

local screen = {}

-- Shown itself, and inside nothing that is hidden.
local function onScreen(frame)
  while frame do
    if not frame._shown then
      return false
    end
    frame = frame._parent
  end
  return true
end

-- The buttons on screen whose text contains `text`.
local function buttons(text)
  local out = {}
  for _, frame in ipairs(context.registry.frames) do
    if frame._kind == "Button" and onScreen(frame) then
      local label = rawget(frame, "text") or rawget(frame, "label")
      local shown = type(label) == "table" and rawget(label, "_text")
      if shown and shown:find(text, 1, true) then
        out[#out + 1] = frame
      end
    end
  end
  return out
end

-- Click the one visible button whose text contains `text`. Fails when there is none, or more than one.
-- With `nth`, click that one of several, counted from the top of the window.
function screen.click(text, nth)
  local found = buttons(text)
  if nth and not found[nth] then
    error("there is no visible button number " .. nth .. " that contains " .. string.format("%q", text), 2)
  elseif not nth and #found ~= 1 then
    error(#found .. " visible buttons contain " .. string.format("%q", text), 2)
  end
  local button = found[nth or 1]
  if not button:IsEnabled() then
    error("the button that contains " .. string.format("%q", text) .. " is disabled", 2)
  end
  button:Click()
end

function screen.hasButton(text)
  return #buttons(text) > 0
end

-- The buttons on screen that the tour of test mode asks the player to press.
function screen.marked()
  local out = {}
  for _, frame in ipairs(context.registry.frames) do
    if frame._kind == "Button" and rawget(frame, "marked") == true and onScreen(frame) then
      out[#out + 1] = frame
    end
  end
  return out
end

-- The texts on screen that contain `text`, as a player reads them (no colour codes), in the order they were made.
-- A heading the window writes in capitals is found by its words as well: "Not here yet" finds "NOT HERE YET".
function screen.texts(text)
  local out = {}
  local wanted = text or ""
  for _, frame in ipairs(context.registry.frames) do
    if frame._kind == "FontString" and onScreen(frame) then
      local shown = metrics.plain(rawget(frame, "_text"))
      local inCapitals = shown == shown:upper() and shown:find(wanted:upper(), 1, true)
      if shown ~= "" and (shown:find(wanted, 1, true) or inCapitals) then
        out[#out + 1] = shown
      end
    end
  end
  return out
end

-- Which of top, middle and bottom an anchor point fixes.
local function upright(point)
  return point:find("TOP") and "top" or (point:find("BOTTOM") and "bottom" or "middle")
end

-- How many of top, middle and bottom the anchors of an object hold.
local function heldEdges(frame)
  local held, count = {}, 0
  for _, entry in ipairs(frame._points) do
    local edge = upright(entry.point)
    count = count + (held[edge] and 0 or 1)
    held[edge] = true
  end
  return count
end

-- The texts on screen whose anchors fix their height: two anchors that hold different ones of top, middle and
-- bottom. The client then makes the text as high as the anchors say, whatever its font needs, and a text with too
-- little height shows nothing. A text should hang by one edge, or by two anchors on the same one.
function screen.squeezedTexts()
  local out = {}
  for _, frame in ipairs(context.registry.frames) do
    if frame._kind == "FontString" and onScreen(frame) and not frame._height and heldEdges(frame) > 1 then
      out[#out + 1] = metrics.plain(rawget(frame, "_text"))
    end
  end
  return out
end

-- Whether some text on screen contains `text`.
function screen.shows(text)
  return #screen.texts(text) > 0
end

-- The one button on screen whose text contains `text`, for a test that looks at it or moves the mouse over it.
function screen.button(text)
  local found = buttons(text)
  if #found ~= 1 then
    error(#found .. " visible buttons contain " .. string.format("%q", text), 2)
  end
  return found[1]
end

-- The first interface object of a kind, for tests that type into the edit box.
function screen.first(kind)
  for _, frame in ipairs(context.registry.frames) do
    if frame._kind == kind then
      return frame
    end
  end
  return nil
end

return screen
