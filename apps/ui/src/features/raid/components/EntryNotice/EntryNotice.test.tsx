import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { IRaidEntry } from "@/lib/raid/Raid.types";

import EntryNotice from "@/features/raid/components/EntryNotice/EntryNotice";

const GUIDE = "https://guide.example";

const RULE = "Everyone needs the amulet.";

function entry(questsDone: number, finished = false): IRaidEntry {
  return {
    name: "Drakefire Amulet",
    start: "Start in Kargath.",
    progress: {
      finished,
      questsDone,
      questsTotal: 14,
      checkedAt: "2026-12-30T12:00:00Z"
    }
  };
}

function render(of: IRaidEntry | null, requires = [RULE]): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <EntryNotice
        raidId='r-1'
        requires={requires}
        guideUrl={GUIDE}
        entry={of}
      />
    </QueryClientProvider>
  );
}

describe("EntryNotice", () => {
  test("renders nothing for a raid anyone can enter", () => {
    expect(render(null, [])).toBe("");
  });

  test("without a quest chain it gives the raid's sentence and the guide, and judges nobody", () => {
    const html = render(null);

    expect(html).toContain(RULE);
    expect(html).toContain(`href="${GUIDE}"`);
    expect(html).not.toContain("text-ok");
    expect(html).not.toContain("text-bad");
  });

  test("a character never read sees what is asked, neither green nor red", () => {
    const html = render({ ...entry(0), progress: null });

    expect(html).toContain("Required");
    expect(html).toContain("Drakefire Amulet");
    expect(html).not.toContain("text-ok");
    expect(html).not.toContain("text-bad");
  });

  test("a cross with the count while quests are missing, with the guide and when it was read", () => {
    const html = render(entry(11));

    expect(html).toContain("text-bad");
    expect(html).toContain("Not attuned");
    expect(html).toContain("11 / 14");
    expect(html).toContain(`href="${GUIDE}"`);
    expect(html).toContain("30 December");
    expect(html).toContain("Check again");
  });

  test("can be closed in every state but the one that stops the player answering", () => {
    expect(render({ ...entry(0), progress: null })).toContain(
      'aria-label="Close"'
    );
    expect(render(entry(14, true))).toContain('aria-label="Close"');
    expect(render(entry(11))).not.toContain('aria-label="Close"');
  });

  test("one line with a tick once finished: no guide, nothing more to read", () => {
    const html = render(entry(14, true));

    expect(html).toContain("text-ok");
    expect(html).toContain("Attuned");
    expect(html).not.toContain(" / 14");
    expect(html).not.toContain(GUIDE);
    expect(html).not.toContain("Check again");
  });
});
