import { describe, expect, test } from "bun:test";

import { COPY } from "@/features/you/components/BattlenetLink/BattlenetLink.constants";
import {
  battlenetLoginHref,
  linkOutcomeMessage
} from "@/features/you/components/BattlenetLink/BattlenetLink.utils";

describe("linkOutcomeMessage", () => {
  test("says how many were verified and how many were not on the account", () => {
    expect(linkOutcomeMessage("linked", 1, 0)).toBe("Verified 1 character.");
    expect(linkOutcomeMessage("linked", 2, 1)).toBe(
      "Verified 2 characters; 1 not on that account."
    );
  });

  test("says when none of the characters are on the account", () => {
    expect(linkOutcomeMessage("linked", 0, 2)).toBe(COPY.notOnAccount);
  });

  test("maps the other outcomes", () => {
    expect(linkOutcomeMessage("taken", 0, 0)).toBe(COPY.taken);
    expect(linkOutcomeMessage("cancelled", 0, 0)).toBe(COPY.cancelled);
    expect(linkOutcomeMessage("anything", 0, 0)).toBe(COPY.failed);
  });
});

describe("battlenetLoginHref", () => {
  test("returns to the page it started from", () => {
    expect(battlenetLoginHref("/me/account")).toBe(
      "/api/auth/battlenet/login?back=%2Fme%2Faccount"
    );
  });
});
