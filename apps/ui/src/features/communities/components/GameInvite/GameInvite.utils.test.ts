import { describe, expect, test } from "bun:test";

import { LINK_PREFIX } from "@/features/communities/components/GameInvite/GameInvite.constants";
import {
  copyButtonVariant,
  isInviteLink
} from "@/features/communities/components/GameInvite/GameInvite.utils";

describe("isInviteLink", () => {
  test("tells a link from a bare code", () => {
    expect(isInviteLink(`${LINK_PREFIX}example.test/x`)).toBe(true);
    expect(isInviteLink("ABC123")).toBe(false);
    expect(isInviteLink("")).toBe(false);
  });
});

describe("copyButtonVariant", () => {
  test("is quiet only beside a link", () => {
    expect(copyButtonVariant(true)).toBe("quiet");
    expect(copyButtonVariant(false)).toBe("primary");
  });
});
