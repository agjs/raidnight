import { MemoryRouter } from "react-router-dom";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsPageView } from "@/features/lead/components/SettingsPage/SettingsPage";
import type { ISettingsPageView } from "@/features/lead/components/SettingsPage/SettingsPage.types";

const VIEW: ISettingsPageView = {
  isLoaded: true,
  canManage: false,
  communityName: "Community"
};

describe("SettingsPageView", () => {
  test("renders nothing until the session has loaded", () => {
    const html = renderToStaticMarkup(
      <SettingsPageView view={{ ...VIEW, isLoaded: false }} />
    );

    expect(html).toBe("");
  });

  test("renders nothing for a player without settings access, who is sent to the raid page", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <SettingsPageView view={VIEW} />
      </MemoryRouter>
    );

    expect(html).toBe("");
  });
});
