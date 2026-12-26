import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsStaffPersonView } from "@/features/lead/components/SettingsStaffPerson/SettingsStaffPerson";

describe("SettingsStaffPersonView", () => {
  test("shows the name and a placeholder when the player has no character yet", () => {
    const html = renderToStaticMarkup(
      <SettingsStaffPersonView
        view={{
          name: "Ada",
          cls: undefined,
          characterId: undefined,
          clsLabel: "No character yet"
        }}
      />
    );

    expect(html).toMatch(/<span[^>]*>Ada<\/span>/);
    expect(html).toContain("No character yet");
    expect(html).toMatch(/<span class="[^"]*bg-card-raised[^"]*"><\/span>/);
  });
});
