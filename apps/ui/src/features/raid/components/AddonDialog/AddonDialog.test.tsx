import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidInfo } from "@/lib/raid/Raid.types";

import AddonDialog from "@/features/raid/components/AddonDialog/AddonDialog";

const noop = () => undefined;

const raid: IRaidInfo = {
  id: "r1",
  key: "karazhan",
  name: "Karazhan",
  size: 10,
  date: "2026-12-30",
  start: "20:00",
  end: null,
  status: "confirmed",
  settled: true,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Vexa",
  guideUrl: null,
  requires: []
};

function render(started: boolean): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <AddonDialog
        raid={raid}
        started={started}
        onClose={noop}
        onSaved={noop}
      />
    </QueryClientProvider>
  );
}

describe("AddonDialog", () => {
  test("waits for the raid to start before it takes a report", () => {
    const html = render(false);

    expect(html).toContain("Copy the plan for the addon");
    expect(html).toContain("Once the raid has started");
    expect(html).not.toContain("<textarea");
  });

  test("takes a report once the raid has started", () => {
    const html = render(true);

    expect(html).toContain("<textarea");
    expect(html).toContain("Read the report");
    expect(html).not.toContain("Save it");
  });
});
