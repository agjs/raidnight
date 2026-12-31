import { expect, test } from "bun:test";

import { COPY } from "@/features/lead/components/RunRaid/RunRaid.constants";

test("the panel is named for what a leader does in it", () => {
  expect(COPY.title).toBe("Run this raid");
});
