-- The addon's files under some folders, in the order the TOC lists them: what a test loads, so that it does not
-- have to name every file of another feature.
return function(prefixes)
  local files = {}
  local toc = assert(io.open("RaidNight.toc"))
  for line in toc:lines() do
    local path = line:gsub("\\", "/"):gsub("%s+$", "")
    for _, prefix in ipairs(prefixes) do
      if path:sub(1, #prefix) == prefix then
        files[#files + 1] = path
      end
    end
  end
  toc:close()
  return files
end
