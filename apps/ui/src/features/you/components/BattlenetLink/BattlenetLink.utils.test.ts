import { describe, expect, test } from "bun:test";

import { battlenetLoginHref } from "@/features/you/components/BattlenetLink/BattlenetLink.utils";

describe("battlenetLoginHref", () => {
  test("encodes the page to return to", () => {
    expect(battlenetLoginHref("/me/account")).toBe(
      "/api/auth/battlenet/login?back=%2Fme%2Faccount"
    );
  });
});
