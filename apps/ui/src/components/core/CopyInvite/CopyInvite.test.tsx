import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CopyInviteButton } from "@/components/core/CopyInvite/CopyInvite";
import {
  COPY_INVITE_DEFAULTS,
  COPY_INVITE_MESSAGES,
  COPY_RAID_LINK
} from "@/components/core/CopyInvite/CopyInvite.constants";

const noop = (): void => undefined;

test("the button shows its icon and label in the given look", () => {
  const html = renderToStaticMarkup(
    <CopyInviteButton
      variant={COPY_INVITE_DEFAULTS.variant}
      label={COPY_INVITE_DEFAULTS.label}
      onCopy={noop}
    />
  );

  expect(html).toContain("border-rule-strong");
  expect(html).toContain("Copy invite link</button>");
  expect(html).toContain("<svg");
});

test("the defaults and messages keep their wording", () => {
  expect(COPY_INVITE_DEFAULTS.label).toBe("Copy invite link");
  expect(COPY_INVITE_MESSAGES.copied).toBe(
    "Invite link copied. Send it to your players."
  );
});

test("a raid's link says what sharing it does", () => {
  expect(COPY_RAID_LINK.label).toBe("Copy raid link");
  expect(COPY_RAID_LINK.copied).toBe("Link copied. Whoever opens it can join.");
});
