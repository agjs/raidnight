import { describe, expect, test } from "bun:test";

import { SHELL_COPY } from "@/components/core/AppShell/AppShell.constants";
import { verifyOutcomeMessage } from "@/components/core/VerifyLine/VerifyLine.utils";

describe("verifyOutcomeMessage", () => {
  test("says how many were verified, how many were not on the account, and that gear is being read", () => {
    expect(verifyOutcomeMessage("linked", 1, 0)).toBe(
      "Verified 1 character. Reading gear from the game."
    );
    expect(verifyOutcomeMessage("linked", 2, 1)).toBe(
      "Verified 2 characters; 1 not on that account. Reading gear from the game."
    );
  });

  test("says when none of the characters are on the account", () => {
    expect(verifyOutcomeMessage("linked", 0, 2)).toBe(SHELL_COPY.notOnAccount);
  });

  test("maps the other outcomes", () => {
    expect(verifyOutcomeMessage("taken", 0, 0)).toBe(SHELL_COPY.taken);
    expect(verifyOutcomeMessage("cancelled", 0, 0)).toBe(SHELL_COPY.cancelled);
    expect(verifyOutcomeMessage("anything", 0, 0)).toBe(SHELL_COPY.failed);
  });
});
