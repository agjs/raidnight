import { describe, expect, test } from "bun:test";

import {
  battlenetLoginHref,
  linkOutcomeMessage
} from "@/features/you/components/BattlenetLink/BattlenetLink.utils";

describe("linkOutcomeMessage", () => {
  test("counts what was verified and missing", () => {
    expect(linkOutcomeMessage("linked", 1, 0)).toBe("Verified 1 character.");
    expect(linkOutcomeMessage("linked", 2, 1)).toBe(
      "Verified 2 characters; 1 not on that account."
    );
    expect(linkOutcomeMessage("linked", 0, 2)).toBe(
      "None of your characters are on that Battle.net account."
    );
  });

  test("words the failures", () => {
    expect(linkOutcomeMessage("taken", 0, 0)).toBe(
      "That Battle.net account is linked to another player."
    );
    expect(linkOutcomeMessage("cancelled", 0, 0)).toBe(
      "Battle.net sign-in cancelled."
    );
    expect(linkOutcomeMessage("other", 0, 0)).toBe(
      "Battle.net could not be reached. Try again."
    );
  });
});

describe("battlenetLoginHref", () => {
  test("encodes the page to return to", () => {
    expect(battlenetLoginHref("/me/account")).toBe(
      "/api/auth/battlenet/login?back=%2Fme%2Faccount"
    );
  });
});
