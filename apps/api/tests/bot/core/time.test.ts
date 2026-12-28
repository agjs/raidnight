import { describe, expect, test } from "bun:test";
import { offerWindowMs } from "../../../src/api/loot";
import {
  clockLabel,
  discordTime,
  quietUntil,
  sameLocalDay,
} from "../../../src/bot/core/time";
import { backoffMs } from "../../../src/bot/outbox/outbox.utils";
import { localParts, zonedToInstant } from "../../../src/lib/time/time";
import { must } from "../../helpers/must";

const CPH = "Europe/Copenhagen";

// A fetch stand-in: the handler sees the address as text, and answers with its own response.

describe("time", () => {
  test("a minute of the day reads as a clock time, with its minutes", () => {
    expect(clockLabel(1200)).toBe("20:00");
    expect(clockLabel(1410)).toBe("23:30");
    expect(clockLabel(15)).toBe("00:15");
    expect(clockLabel(1440)).toBe("midnight");
    expect(clockLabel(1515)).toBe("01:15");
    expect(clockLabel(1620)).toBe("03:00");
  });
  test("Discord timestamp markup uses whole seconds", () => {
    expect(discordTime(1767225600999, "F")).toBe("<t:1767225600:F>");
    expect(discordTime(1767225600000, "R")).toBe("<t:1767225600:R>");
  });
  test("quiet hours: 22:00 to 08:00 local, deferred to 08:00", () => {
    const late = zonedToInstant(CPH, 2026, 12, 23, 23, 30);
    const until = must(quietUntil(CPH, late), "the quiet hours end");
    const p = localParts(CPH, until);

    expect([p.year, p.month, p.day, p.hour]).toEqual([2026, 12, 24, 8]);
    const early = zonedToInstant(CPH, 2026, 12, 23, 3, 0);

    expect(
      localParts(CPH, must(quietUntil(CPH, early), "the quiet hours end")).day
    ).toBe(23);
    expect(
      quietUntil(CPH, zonedToInstant(CPH, 2026, 12, 23, 12, 0))
    ).toBeNull();
  });
  test("same local day", () => {
    expect(
      sameLocalDay(
        CPH,
        zonedToInstant(CPH, 2026, 12, 23, 9, 0),
        zonedToInstant(CPH, 2026, 12, 23, 23, 0)
      )
    ).toBe(true);
    expect(
      sameLocalDay(
        CPH,
        zonedToInstant(CPH, 2026, 12, 23, 23, 0),
        zonedToInstant(CPH, 2026, 12, 24, 1, 0)
      )
    ).toBe(false);
  });
  test("retry delays double and stop at 30 minutes", () => {
    expect([1, 2, 3].map(backoffMs)).toEqual([30_000, 60_000, 120_000]);
    expect(backoffMs(20)).toBe(30 * 60_000);
  });
  test("a replacement window is hours when the raid is over a day away, minutes inside a day", () => {
    const now = Date.UTC(2026, 11, 23, 12);

    expect(offerWindowMs(now + 3 * 86_400_000, now, 4, 20)).toBe(4 * 3_600_000);
    expect(offerWindowMs(now + 3 * 3_600_000, now, 4, 20)).toBe(20 * 60_000);
  });
});
