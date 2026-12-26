import { createElement } from "react";

import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import type { CommunityRole } from "@/lib/community/Community.types";

import { Row } from "@/components/ui/Row/index";

import type { ILeaderInput } from "@/features/player/components/LeaderPanel/LeaderPanel.types";
import {
  buildPicks,
  buildRoles,
  buildStats,
  fixedRoleNote,
  isFixedMember,
  pickToast,
  removeTitle,
  removedToast,
  roleToast,
  standingText
} from "@/features/player/components/LeaderPanel/LeaderPanel.utils";

const member: ILeaderInput = {
  name: "Jaina",
  role: "Helper",
  pin: null,
  standing: "Regular",
  attended: 3,
  of: 4,
  noShows: 0,
  benched: 1,
  gear: 1234
};

describe("leaderPanel utils", () => {
  test("lets a pin override the standing", () => {
    expect(standingText("in", "New")).toBe("Always core");
    expect(standingText("out", "New")).toBe("Left out of line-ups");
    expect(standingText(null, "New")).toBe("New");
  });

  test("builds the stats", () => {
    expect(buildStats(member)).toEqual({
      standing: "Regular",
      attended: 3,
      of: 4,
      noShows: 0,
      noShowsClass: "text-fg",
      benched: 1,
      gearText: "1,234"
    });

    const fresh = buildStats({ ...member, of: 0, gear: 0, noShows: 2 });

    expect(fresh.attended).toBeNull();
    expect(fresh.gearText).toBe("–");
    expect(fresh.noShowsClass).toBe("text-bad");
  });

  test("fixes your own role and the owner's", () => {
    expect(isFixedMember(member)).toBe(false);
    expect(isFixedMember({ ...member, you: true })).toBe(true);
    expect(isFixedMember({ ...member, owner: true })).toBe(true);
  });

  test("says why a role is fixed", () => {
    expect(fixedRoleNote({ ...member, you: true })).toBe(
      "This is you. Another admin can change your role."
    );
    expect(fixedRoleNote({ ...member, owner: true, you: true })).toBe(
      "You started this community, so you stay its admin."
    );
    expect(fixedRoleNote({ ...member, owner: true })).toBe(
      "Jaina started this community and stays its admin."
    );
  });

  test("marks a checked choice", () => {
    const chosen = renderToStaticMarkup(
      createElement(Row, { variant: "radio", on: true }, "One")
    );
    const other = renderToStaticMarkup(
      createElement(Row, { variant: "radio", on: false }, "Two")
    );

    expect(chosen).toContain('aria-checked="true"');
    expect(other).toContain('aria-checked="false"');
  });

  test("words the toasts and the remove title", () => {
    expect(roleToast("Jaina", "Leader")).toBe("Jaina is now a leader.");
    expect(pickToast("Jaina", "By the numbers")).toBe("Jaina: by the numbers.");
    expect(removedToast("Jaina", 1)).toBe(
      "Jaina removed. Left 1 upcoming raid."
    );
    expect(removedToast("Jaina", 0)).toBe(
      "Jaina removed. Left 0 upcoming raids."
    );
    expect(removeTitle("Jaina")).toBe("Remove Jaina from the community?");
  });

  test("selects only a different role", () => {
    const chosen: CommunityRole[] = [];
    const view = buildRoles(member, (role) => {
      chosen.push(role);
    });

    expect(view.note).toBeNull();
    expect(view.options.map((o) => o.checked)).toEqual([false, true, false]);
    expect(view.options[1]?.checked).toBe(true);
    expect(view.options[0]?.checked).toBe(false);

    for (const option of view.options) {
      option.onSelect();
    }

    expect(chosen).toEqual(["Member", "Leader"]);
  });

  test("notes a fixed role", () => {
    const view = buildRoles({ ...member, you: true }, () => undefined);

    expect(view.note).toBe("This is you. Another admin can change your role.");
  });

  test("selects only a different pick", () => {
    const chosen: [string | null, string][] = [];
    const picks = buildPicks(member, (pin, label) => {
      chosen.push([pin, label]);
    });

    expect(picks.map((p) => p.checked)).toEqual([true, false, false]);

    for (const pick of picks) {
      pick.onSelect();
    }

    expect(chosen).toEqual([
      ["in", "Always count as core"],
      ["out", "Leave out of line-ups"]
    ]);
  });
});
