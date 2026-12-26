import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsReplaceInvite } from "@/features/lead/components/SettingsReplaceInvite/SettingsReplaceInvite";
import type { ISettingsReplaceInviteView } from "@/features/lead/components/SettingsReplaceInvite/SettingsReplaceInvite.types";

const VIEW: ISettingsReplaceInviteView = {
  options: [
    {
      value: "never",
      label: "Never",
      selected: false,
      icon: "calendar",
      onSelect: () => undefined
    },
    {
      value: "30d",
      label: "30 days",
      selected: true,
      icon: "tick",
      onSelect: () => undefined
    }
  ],
  isPending: false,
  onReplace: () => undefined,
  onKeep: () => undefined,
  onClose: () => undefined
};

describe("SettingsReplaceInvite", () => {
  test("lists the expiry choices and marks the selected one", () => {
    const html = renderToStaticMarkup(<SettingsReplaceInvite view={VIEW} />);

    expect(html).toContain("Replace the invite link?");
    expect(html).toContain("Never");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("Keep current link");
  });
});
