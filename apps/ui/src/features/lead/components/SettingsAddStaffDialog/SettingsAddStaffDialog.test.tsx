import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsAddStaffDialogView } from "@/features/lead/components/SettingsAddStaffDialog/SettingsAddStaffDialog";
import { membersToAdd } from "@/features/lead/components/SettingsAddStaffDialog/SettingsAddStaffDialog.utils";

const PEOPLE = [
  { userId: "1", name: "Ada", role: "member" as const },
  { userId: "2", name: "Adrian", role: "member" as const },
  { userId: "3", name: "Bo", role: "helper" as const }
];

describe("membersToAdd", () => {
  test("lists only plain members, all of them when the search is blank", () => {
    expect(membersToAdd(PEOPLE, "  ").map((person) => person.userId)).toEqual([
      "1",
      "2"
    ]);
  });

  test("narrows by name, ignoring case", () => {
    expect(membersToAdd(PEOPLE, "ADR").map((person) => person.userId)).toEqual([
      "2"
    ]);
  });
});

describe("SettingsAddStaffDialogView", () => {
  test("says no one matches when the search finds nobody", () => {
    const html = renderToStaticMarkup(
      <SettingsAddStaffDialogView
        view={{
          query: "zzz",
          onQueryChange: () => undefined,
          rows: [],
          isEmpty: true,
          isPending: false,
          onClose: () => undefined
        }}
      />
    );

    expect(html).toContain("No one matches.");
    expect(html).toContain('aria-label="Search members"');
  });
});
