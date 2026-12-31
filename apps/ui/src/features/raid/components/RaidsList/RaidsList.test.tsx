import { expect, test } from "bun:test";

import { COPY } from "@/features/raid/components/RaidsList/RaidsList.constants";

test("the page is named for what it lists", () => {
  expect(COPY.title).toBe("Raids");
  expect(COPY.thisWeek).toBe("This raid week");
});
