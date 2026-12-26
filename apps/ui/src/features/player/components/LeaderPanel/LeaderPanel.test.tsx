import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Row } from "@/components/ui/Row/index";

import { LEADER_COPY } from "@/features/player/components/LeaderPanel/LeaderPanel.constants";
import {
  buildStats,
  fixedRoleNote,
  isFixedMember,
  removedToast,
  roleToast,
  standingText
} from "@/features/player/components/LeaderPanel/LeaderPanel.utils";

const base = {
  name: "Ann",
  role: "Member" as const,
  pin: null,
  standing: "Core",
  attended: 3,
  of: 4,
  noShows: 1,
  benched: 0,
  gear: 0
};

describe("standingText", () => {
  test("a pin overrides the numbers' standing", () => {
    expect(standingText("in", "New")).toBe(LEADER_COPY.pinAlwaysCore);
    expect(standingText("out", "New")).toBe(LEADER_COPY.pinLeftOut);
    expect(standingText(null, "New")).toBe("New");
  });
});

describe("buildStats", () => {
  test("shows a dash for attendance and gear when there is none", () => {
    const stats = buildStats({ ...base, of: 0, attended: 0 });

    expect(stats.attended).toBeNull();
    expect(stats.gearText).toBe(LEADER_COPY.noValue);
  });

  test("flags no-shows only when there are some", () => {
    expect(buildStats(base).noShowsClass).toBe("text-bad");
    expect(buildStats({ ...base, noShows: 0 }).noShowsClass).toBe("text-fg");
  });
});

describe("fixed members", () => {
  test("you and the owner are never changed from here", () => {
    expect(isFixedMember({ ...base, you: true })).toBe(true);
    expect(isFixedMember({ ...base, owner: true })).toBe(true);
    expect(isFixedMember(base)).toBe(false);
  });

  test("the note names the owner's admin role", () => {
    expect(fixedRoleNote({ ...base, owner: true, you: true })).toBe(
      LEADER_COPY.roleOwnSelf
    );
    expect(fixedRoleNote({ ...base, you: true })).toBe(
      LEADER_COPY.roleFixedSelf
    );
    expect(fixedRoleNote({ ...base, owner: true })).toBe(
      "Ann started this community and stays its admin."
    );
  });
});

test("choices mark the selected one", () => {
  const chosen = renderToStaticMarkup(<Row variant='radio' on />);
  const other = renderToStaticMarkup(<Row variant='radio' />);

  expect(chosen).toContain('aria-checked="true"');
  expect(other).toContain('aria-checked="false"');
});

test("toasts keep the wording the leaders know", () => {
  expect(roleToast("Ann", "Helper")).toBe("Ann is now a helper.");
  expect(removedToast("Ann", 1)).toBe("Ann removed. Left 1 upcoming raid.");
  expect(removedToast("Ann", 2)).toBe("Ann removed. Left 2 upcoming raids.");
});
