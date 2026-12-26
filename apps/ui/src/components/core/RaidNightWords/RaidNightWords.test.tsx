import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SHELL_COPY } from "@/components/core/AppShell/AppShell.constants";
import { RaidNightWords } from "@/components/core/RaidNightWords/RaidNightWords";

test("the sigil and the wordmark with its tagline", () => {
  const markup = renderToStaticMarkup(<RaidNightWords />);

  expect(markup).toContain("/sigil.png");
  expect(markup).toContain(SHELL_COPY.wordmark);
  expect(markup).toContain(SHELL_COPY.tagline);
});
