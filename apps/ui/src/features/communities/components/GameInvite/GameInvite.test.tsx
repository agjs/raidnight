import { expect, test } from "bun:test";

import {
  copyButtonVariant,
  isInviteLink
} from "@/features/communities/components/GameInvite/GameInvite.utils";

test("only an https address counts as a link", () => {
  expect(isInviteLink("https://example.test/invite")).toBe(true);
  expect(isInviteLink("ABC-123")).toBe(false);
});

test("a link's copy button is the quiet one", () => {
  expect(copyButtonVariant(true)).toBe("quiet");
  expect(copyButtonVariant(false)).toBe("primary");
});
