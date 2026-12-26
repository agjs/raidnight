import { MemoryRouter } from "react-router-dom";

import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RouteErrorBoundary } from "@/app/RouteErrorBoundary";
import { ROUTE_ERROR_COPY } from "@/app/RouteErrorBoundary.constants";

// there is no DOM here and server rendering skips error boundaries, so the failed state is set by hand
test("a page that threw shows the message and a reload link to the same address", () => {
  const boundary = new RouteErrorBoundary({ children: "the page" });

  boundary.state = RouteErrorBoundary.getDerivedStateFromError();

  const markup = renderToStaticMarkup(
    <MemoryRouter initialEntries={["/raid/r1"]}>
      {boundary.render()}
    </MemoryRouter>
  );

  expect(markup).toContain(ROUTE_ERROR_COPY.message);
  expect(markup).toContain(ROUTE_ERROR_COPY.reload);
  expect(markup).toContain('href="/raid/r1"');
  expect(markup).not.toContain("the page");
});

test("a page that did not throw is shown as it is", () => {
  const markup = renderToStaticMarkup(
    <RouteErrorBoundary>the page</RouteErrorBoundary>
  );

  expect(markup).toBe("the page");
});
