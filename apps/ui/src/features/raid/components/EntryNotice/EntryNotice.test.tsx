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
    <EntryNotice requires={requires} guideUrl={GUIDE} entry={of} />
  );
}

describe("EntryNotice", () => {
  test("renders nothing for a raid anyone can enter", () => {
    expect(render(null, [])).toBe("");
  });

  test("without a quest chain it lists the requirements and the guide, and judges nobody", () => {
    const html = render(null);

    expect(html).toContain(`<li>${RULE}</li>`);
    expect(html).toContain(`href="${GUIDE}"`);
    expect(html).not.toContain("text-ok");
    expect(html).not.toContain("text-bad");
  });

  test("a character never read sees where to start, neither green nor red", () => {
    const html = render({ ...entry(0), progress: null });

    expect(html).toContain("Start in Kargath.");
    expect(html).not.toContain("text-ok");
    expect(html).not.toContain("text-bad");
  });

  test("red with the count while quests are missing; the start only for who has not started", () => {
    const html = render(entry(11));

    expect(html).toContain("text-bad");
    expect(html).toContain(
      "You still need the Drakefire Amulet: 11 of 14 quests done"
    );
    expect(html).toContain("30 December");
    expect(html).not.toContain("Start in Kargath.");
    expect(render(entry(0))).toContain("Start in Kargath.");
  });

  test("green once finished, with only the reminder to bring it", () => {
    const html = render(entry(14, true));

    expect(html).toContain("text-ok");
    expect(html).toContain("Quests finished: Drakefire Amulet");
    expect(html).toContain("Have it in your bags");
    expect(html).not.toContain(RULE);
    expect(html).not.toContain(GUIDE);
  });
});
