import { describe, expect, test } from "bun:test";

import { COPY } from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.constants";
import { describeTold } from "@/features/lead/components/CancelRaidDialog/CancelRaidDialog.utils";

describe("describeTold", () => {
  test("covers the error, loading and empty states", () => {
    expect(describeTold(3, true)).toBe(COPY.couldNotCount);
    expect(describeTold(undefined, false)).toBe(COPY.counting);
    expect(describeTold(0, false)).toBe(COPY.nobodySignedUp);
  });

  test("counts the players told", () => {
    expect(describeTold(1, false)).toBe(`1 ${COPY.singlePlayer} ${COPY.told}`);
    expect(describeTold(5, false)).toBe(`5 ${COPY.manyPlayers} ${COPY.told}`);
  });
});
