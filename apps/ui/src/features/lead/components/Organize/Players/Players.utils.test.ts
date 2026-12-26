import { describe, expect, test } from "bun:test";

import type { IBossRequest, IRaidInfo } from "@/lib/raid/Raid.types";

import { PLAYERS_COPY } from "@/features/lead/components/Organize/Organize.constants";
import type {
  IShortage,
  IWaiting
} from "@/features/lead/components/Organize/Organize.types";
import {
  criticalText,
  lineUpLabel,
  nudgeLabel,
  nudgeToast,
  openRequestCount,
  requestsWaitText,
  shortageText,
  signupHow,
  signupState,
  spotsText,
  unreachableText,
  waitingText
} from "@/features/lead/components/Organize/Players/Players.utils";

const request: IBossRequest = {
  id: "q",
  raidId: "r",
  fromName: "Ada",
  mine: false,
  onBench: false,
  bossIndex: 0,
  replacesName: null,
  status: "open"
};

const waiting: IWaiting = {
  count: 2,
  names: ["Ada", "Bo"],
  pool: 5,
  askable: 2,
  unreachable: []
};

const short: IShortage = {
  level: "critical",
  summary: "one healer short",
  decideBy: { date: "2026-03-03", time: "18:00" },
  proceeding: false
};

const raid: IRaidInfo = {
  id: "r",
  key: "k",
  name: "Raid",
  size: 20,
  date: "2026-03-05",
  start: "19:30",
  end: null,
  status: "confirmed",
  settled: false,
  settles: null,
  canReopen: false,
  shortage: null,
  leaderName: "Ada",
  guideUrl: null,
  requires: []
};

describe("openRequestCount", () => {
  test("counts open requests only", () => {
    expect(
      openRequestCount([request, { ...request, status: "approved" }])
    ).toBe(1);
    expect(openRequestCount(undefined)).toBe(0);
  });
});

describe("spotsText", () => {
  test("words filled and overfull raids", () => {
    expect(spotsText(20, 20)).toBe("20 of 20 spots filled");
    expect(spotsText(22, 20)).toBe("22 signed up for 20 spots");
  });
});

describe("waitingText", () => {
  test("names who has not answered", () => {
    expect(waitingText({ ...waiting, count: 0 })).toBe(".");
    expect(waitingText(waiting)).toBe(
      ". Usually free, no answer yet: Ada, Bo."
    );
    expect(waitingText({ ...waiting, askable: 0 })).toEndWith(
      ` ${PLAYERS_COPY.askedToday}`
    );
  });
});

describe("requestsWaitText", () => {
  test("pluralises", () => {
    expect(requestsWaitText(0)).toBe("");
    expect(requestsWaitText(1)).toBe(" 1 boss request waits for you.");
    expect(requestsWaitText(2)).toBe(" 2 boss requests wait for you.");
  });
});

describe("shortageText", () => {
  test("shows once sign-ups are close to full", () => {
    expect(shortageText(short, 16, 20, false)).toBe(" One healer short.");
    expect(shortageText(short, 15, 20, false)).toBe("");
    expect(shortageText(short, 20, 20, true)).toBe("");
    expect(shortageText(null, 20, 20, false)).toBe("");
  });
});

describe("criticalText", () => {
  test("asks for a decision by a time", () => {
    const text = criticalText(short, false);

    expect(text).toContain("3 Mar");
    expect(text).toContain("18:00");
  });

  test("says when the raid runs short anyway", () => {
    expect(criticalText({ ...short, proceeding: true }, false)).toBe(
      PLAYERS_COPY.tooFewRaid
    );
  });

  test("is empty otherwise", () => {
    expect(criticalText(null, false)).toBe("");
    expect(criticalText(short, true)).toBe("");
    expect(criticalText({ ...short, level: "playable" }, false)).toBe("");
    expect(criticalText({ ...short, decideBy: null }, false)).toBe("");
  });
});

describe("unreachableText", () => {
  test("names who the bot cannot reach", () => {
    expect(unreachableText([])).toBe("");
    expect(unreachableText(["Ada"])).toBe(
      ` ${PLAYERS_COPY.cannotReach} Ada ${PLAYERS_COPY.onDiscord}`
    );
  });
});

describe("signupState", () => {
  test("puts the spot count in bold ahead of the rest", () => {
    const parts = signupState(raid, 4, waiting, 1, false);

    expect(parts).toHaveLength(6);
    expect(parts[0]).toEqual({ text: "4 of 20 spots filled", isBold: true });
    expect(parts[2]?.text).toBe(" 1 boss request waits for you.");
  });
});

describe("signupHow", () => {
  test("depends on how settled the raid is", () => {
    expect(signupHow(raid, true)).toBeNull();
    expect(signupHow(raid, false)).toBe(PLAYERS_COPY.howNeedsYes);
    expect(signupHow({ ...raid, settled: true }, false)).toBe(
      PLAYERS_COPY.howSettled
    );
    expect(
      signupHow(
        { ...raid, settles: { date: "2026-03-04", time: "12:00" } },
        false
      )
    ).toContain("12:00");
  });
});

describe("nudgeLabel", () => {
  test("names one, all, or those not asked today", () => {
    expect(nudgeLabel({ ...waiting, count: 1, names: ["Ada"] })).toBe(
      "Ask Ada"
    );
    expect(nudgeLabel(waiting)).toBe("Ask these 2");
    expect(nudgeLabel({ ...waiting, askable: 1 })).toBe(
      "Ask the 1 not asked today"
    );
  });
});

describe("nudgeToast", () => {
  test("words how many were asked", () => {
    expect(nudgeToast(0)).toBe(PLAYERS_COPY.nudgeNobody);
    expect(nudgeToast(1)).toBe(PLAYERS_COPY.nudgeOne);
    expect(nudgeToast(3)).toBe("Asked 3 players again on Discord.");
  });
});

describe("lineUpLabel", () => {
  test("counts waiting requests", () => {
    expect(lineUpLabel(0)).toBe(PLAYERS_COPY.arrange);
    expect(lineUpLabel(1)).toBe("Line-up · 1 request");
    expect(lineUpLabel(2)).toBe("Line-up · 2 requests");
  });
});
