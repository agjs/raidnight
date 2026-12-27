import { MemoryRouter } from "react-router-dom";

import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Loading, Screen } from "@/components/core/Loading/Loading";
import { LOADING_CLASS } from "@/components/core/Loading/Loading.constants";

test("nothing is drawn until the app has waited for data for a moment", () => {
  expect(renderToStaticMarkup(<Loading />)).toBe("");
  expect(renderToStaticMarkup(<Loading variant='screen' />)).toBe("");
});

test("it shows only while it is the one thing in its place", () => {
  expect(LOADING_CLASS).toContain("hidden");
  expect(LOADING_CLASS).toContain("only:block");
});

test("the page's place is empty while the page has nothing, so `:only-child` can see that", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>
  );

  expect(html).toBe('<main id="screen" class="w-full max-w-[1280px]"></main>');
});
