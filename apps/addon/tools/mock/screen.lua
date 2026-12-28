-- What a test sees on screen and does to it: finding interface objects and clicking buttons.
local context = require("mock.context")

local screen = {}

-- The buttons on screen whose text contains `text`.
local function buttons(text)
  local out = {}
  for _, frame in ipairs(context.registry.frames) do
    if frame._kind == "Button" and frame._shown then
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
  found[nth or 1]:Click()
end

function screen.hasButton(text)
  return #buttons(text) > 0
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
