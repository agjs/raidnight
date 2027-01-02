import { expect, test } from "bun:test";

import { COPY } from "@/features/communities/components/Apply/Apply.constants";

test("the form says who reads the answers and what a yes means", () => {
  expect(COPY.note).toContain("The leaders see your Discord name");
  expect(COPY.note).toContain("If they say yes, you're in.");
});
