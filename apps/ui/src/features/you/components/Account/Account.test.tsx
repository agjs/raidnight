import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { AccountView } from "@/features/you/components/Account/Account";
import { COPY } from "@/features/you/components/Account/Account.constants";
import type { IAccountView } from "@/features/you/components/Account/Account.types";

const VIEW: IAccountView = {
  community: "Forever",
  characters: [],
  allVerified: false,
  anyVerified: false,
  battlenetTitle: COPY.notVerified,
  battlenetText: COPY.unverifiedHint,
  usualTimesText: " Raids are planned around them.",
  times: null,
  sharing: null,
  messages: null,
  onSignOut: () => undefined,
  onLeave: () => undefined,
  isLeaving: false,
  onCloseLeave: () => undefined
};

describe("AccountView", () => {
  test("explains who can see recipes before sharing", () => {
    const sharing = {
      title: COPY.craftSharing,
      text: COPY.craftsHidden,
      label: COPY.shareCrafts,
      disabled: false,
      onToggle: () => undefined
    };
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AccountView view={{ ...VIEW, sharing }} />
      </MemoryRouter>
    );

    expect(html).toContain(COPY.craftsHidden);
    expect(html).toContain(COPY.shareCrafts);
  });

  test("says the character is not verified yet, and names the community to leave", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AccountView view={VIEW} />
      </MemoryRouter>
    );

    expect(html).toContain(COPY.notVerified);
    expect(html).toContain("Leave Forever");
    expect(html).not.toContain(COPY.discordMessages);
  });
});
