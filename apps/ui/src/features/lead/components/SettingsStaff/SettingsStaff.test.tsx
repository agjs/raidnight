import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsStaffView } from "@/features/lead/components/SettingsStaff/SettingsStaff";
import { leadersAndHelpers } from "@/features/lead/components/SettingsStaff/SettingsStaff.utils";

describe("leadersAndHelpers", () => {
  test("keeps leaders, helpers and admins and drops plain members", () => {
    const staff = [
      { userId: "1", name: "Ada", role: "member" as const },
      { userId: "2", name: "Bo", role: "helper" as const },
      { userId: "3", name: "Cy", role: "admin" as const }
    ];

    expect(leadersAndHelpers(staff).map((person) => person.userId)).toEqual([
      "2",
      "3"
    ]);
  });
});

describe("SettingsStaffView", () => {
  test("renders nothing while the staff list loads", () => {
    expect(renderToStaticMarkup(<SettingsStaffView view={undefined} />)).toBe(
      ""
    );
  });

  test("says so when there are no leaders or helpers yet", () => {
    const html = renderToStaticMarkup(
      <SettingsStaffView
        view={{
          people: [],
          isEmpty: true,
          isAdmin: false,
          adding: false,
          onOpenAdd: () => undefined,
          onCloseAdd: () => undefined
        }}
      />
    );

    expect(html).toContain("No leaders or helpers yet.");
    expect(html).not.toContain("Add a leader or helper");
  });
});
