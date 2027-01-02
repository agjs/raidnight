import { expect, test } from "bun:test";

import { LEVEL_CHOICES } from "@/features/communities/components/Recruiting/Recruiting.constants";

test("a class and role is not looked for, welcome or wanted", () => {
  expect(LEVEL_CHOICES.map(({ label }) => label)).toEqual([
    "No",
    "Welcome",
    "Wanted"
  ]);
});
