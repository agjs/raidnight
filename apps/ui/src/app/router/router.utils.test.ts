import { expect, test } from "bun:test";

import { routerBasename } from "@/app/router/router.utils";

test("roots the router at the community only over http with a slug", () => {
  expect(routerBasename("oak")).toBe("/c/oak");
  expect(routerBasename("a b")).toBe("/c/a%20b");
  expect(routerBasename(null)).toBeUndefined();
  expect(routerBasename("")).toBeUndefined();
});
