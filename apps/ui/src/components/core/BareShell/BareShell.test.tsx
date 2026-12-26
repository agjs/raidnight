import { MemoryRouter } from "react-router-dom";

import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SHELL_COPY } from "@/components/core/AppShell/AppShell.constants";
import { BareShell } from "@/components/core/BareShell/BareShell";

test("the logo of a bare page links home and is named for screen readers", () => {
  const markup = renderToStaticMarkup(
    <MemoryRouter>
      <BareShell />
    </MemoryRouter>
  );

  expect(markup).toContain('href="/"');
  expect(markup).toContain(`aria-label="${SHELL_COPY.home}"`);
  expect(markup).toContain("Raid Night");
});
