import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SHELL_COPY } from "@/components/core/AppShell/AppShell.constants";
import { VerifyLine } from "@/components/core/VerifyLine/VerifyLine";

test("the verify line says what verifying gives and offers the Battle.net button", () => {
  const markup = renderToStaticMarkup(<VerifyLine />);

  expect(markup).toContain(SHELL_COPY.gear);
  expect(markup).toContain(SHELL_COPY.recipes);
  expect(markup).toContain(SHELL_COPY.loot);
  expect(markup).toContain(SHELL_COPY.verifyButton);
});
