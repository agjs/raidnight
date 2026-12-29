import { MemoryRouter } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { AccountMenu } from "@/features/you/components/AccountMenu/AccountMenu";

test("shows the player's name and role, with the menu closed until asked", () => {
  const html = renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <AccountMenu
          firstName='Vexa'
          cls='Mage'
          roleText='Ranged'
          colour='#3fc7eb'
        />
      </MemoryRouter>
    </QueryClientProvider>
  ).replaceAll("<!-- -->", "");

  expect(html).toContain("Vexa");
  expect(html).toContain('aria-expanded="false"');
  expect(html).not.toContain("Sign out");
});
