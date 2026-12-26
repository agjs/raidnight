import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsCloseCommunity } from "@/features/lead/components/SettingsCloseCommunity/SettingsCloseCommunity";
import type { ISettingsCloseCommunityView } from "@/features/lead/components/SettingsCloseCommunity/SettingsCloseCommunity.types";

const VIEW: ISettingsCloseCommunityView = {
  title: "Close Lantern?",
  isPending: false,
  onConfirm: () => undefined,
  onKeep: () => undefined,
  onClose: () => undefined
};

describe("SettingsCloseCommunity", () => {
  test("asks the question with the community's name and says it cannot be undone here", () => {
    const html = renderToStaticMarkup(<SettingsCloseCommunity view={VIEW} />);

    expect(html).toContain("Close Lantern?");
    expect(html).toContain("This cannot be undone here.");
    expect(html).toContain("Keep it");
  });

  test("disables the confirm button while the close is sending", () => {
    const html = renderToStaticMarkup(
      <SettingsCloseCommunity view={{ ...VIEW, isPending: true }} />
    );

    expect(html).toContain("disabled");
  });
});
