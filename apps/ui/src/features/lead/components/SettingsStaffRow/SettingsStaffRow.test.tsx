import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SettingsStaffRowView } from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow";
import type { ISettingsStaffRowView } from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.types";
import { buildRoleOptions } from "@/features/lead/components/SettingsStaffRow/SettingsStaffRow.utils";

const NOOP = () => undefined;

const PERSON = { userId: "u1", name: "Ada", role: "helper" } as const;

function renderRow(view: ISettingsStaffRowView): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <SettingsStaffRowView view={view} />
    </QueryClientProvider>
  );
}

describe("SettingsStaffRowView", () => {
  test("shows a read-only role word when the viewer cannot change it", () => {
    const html = renderRow({
      person: PERSON,
      canChangeRole: false,
      readOnlyWord: "Helper",
      groupLabel: "Role of Ada",
      options: [],
      isPending: false
    });

    expect(html).toMatch(/<span[^>]*>Ada<\/span>/);
    expect(html).toMatch(/<span[^>]*>Helper<\/span>/);
    expect(html).not.toContain('role="group"');
  });

  test("offers the three roles, with the current one pressed, when it can change", () => {
    const html = renderRow({
      person: PERSON,
      canChangeRole: true,
      readOnlyWord: "Helper",
      groupLabel: "Role of Ada",
      options: buildRoleOptions("helper", NOOP),
      isPending: false
    });

    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Role of Ada"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("Member");
    expect(html).toContain("Leader");
  });
});

describe("buildRoleOptions", () => {
  test("marks only the current role as selected, in segment order", () => {
    const options = buildRoleOptions("leader", NOOP);

    expect(options.map((option) => option.role)).toEqual([
      "member",
      "helper",
      "leader"
    ]);
    expect(options.map((option) => option.selected)).toEqual([
      false,
      false,
      true
    ]);
  });
});
