import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { PrioritiesView } from "@/features/lead/components/Priorities/Priorities";

describe("PrioritiesView", () => {
  test("renders nothing until the priorities, the roster and the raid have loaded", () => {
    expect(renderToStaticMarkup(<PrioritiesView view={undefined} />)).toBe("");
  });
});
