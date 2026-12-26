import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RemovedMembersView } from "@/features/lead/components/RemovedMembers/RemovedMembers";
import type { IRemovedMembersView } from "@/features/lead/components/RemovedMembers/RemovedMembers.types";
import { restoredMessage } from "@/features/lead/components/RemovedMembers/RemovedMembers.utils";

const VIEW: IRemovedMembersView = {
  heading: "Removed",
  isPending: false,
  rows: [
    {
      userId: "u1",
      name: "Bo",
      removedLine: "Removed 4 Jan 2026",
      onRestore: () => undefined
    }
  ]
};

describe("RemovedMembers utils", () => {
  test("the restore toast names the member", () => {
    expect(restoredMessage("Bo")).toBe("Bo is back in the community.");
  });
});

describe("RemovedMembersView", () => {
  test("renders nothing when there is no view", () => {
    expect(renderToStaticMarkup(<RemovedMembersView view={null} />)).toBe("");
  });

  test("shows the heading, the removal date and a restore button", () => {
    const html = renderToStaticMarkup(<RemovedMembersView view={VIEW} />);

    expect(html).toContain("Removed");
    expect(html).toContain("Removed 4 Jan 2026");
    expect(html).toContain("Restore");
  });
});
