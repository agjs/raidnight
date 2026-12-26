import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidInfo } from "@/lib/raid/Raid.types";

import CantMakeItDialog from "@/features/raid/components/CantMakeItDialog/CantMakeItDialog";

const ignoreClose = () => undefined;

const RAID: IRaidInfo = {
  id: "r1",
  key: "test",
  name: "Test Raid",
  size: 25,
  date: "2026-01-07",
  start: "20:00",
  end: null,
  status: "confirmed",
  settled: false,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Lead",
  guideUrl: null,
  requires: []
};

describe("CantMakeItDialog", () => {
  test("names the raid and its day", () => {
    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <CantMakeItDialog raid={RAID} onClose={ignoreClose} />
      </QueryClientProvider>
    );

    expect(html).toContain("You will be taken out of Test Raid on ");
    expect(html).toContain("Wednesday");
    expect(html).toContain("Yes, take me out</button>");
  });
});
