import { MemoryRouter } from "react-router-dom";

import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import PhoneBar from "@/components/core/PhoneBar/PhoneBar";

test("the bar marks the page that is open", () => {
  const markup = renderToStaticMarkup(
    <MemoryRouter initialEntries={["/lead/crafting"]}>
      <PhoneBar />
    </MemoryRouter>
  );

  expect(markup).toContain('aria-current="page" href="/lead/crafting"');
  expect(markup).toContain("You");
});
