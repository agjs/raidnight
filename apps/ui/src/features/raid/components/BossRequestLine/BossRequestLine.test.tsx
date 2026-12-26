import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IBossRequest } from "@/lib/raid/Raid.types";

import BossRequestLine from "@/features/raid/components/BossRequestLine/BossRequestLine";

const request: IBossRequest = {
  id: "q1",
  raidId: "r1",
  fromName: "Nyx",
  mine: false,
  onBench: true,
  bossIndex: 0,
  replacesName: "Sprig",
  status: "open"
};

function render(shown: IBossRequest): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <BossRequestLine request={shown} bossName='Gruul' />
    </QueryClientProvider>
  );
}

describe("BossRequestLine", () => {
  test("names the player, the boss and whose place it is", () => {
    expect(render(request)).toBe(
      "<b>Nyx</b>, on the bench, asks to play <b>Gruul</b> in <b>Sprig</b>&#x27;s place."
    );
  });

  test("marks your own request", () => {
    expect(render({ ...request, mine: true, replacesName: null })).toBe(
      "<b>Nyx</b> (you) asks to play <b>Gruul</b>."
    );
  });
});
