/*
 * Line-up moves on Barrow Deeps: what a member may not change, what a helper may move, and the swap rule for full groups.
 */
import { assert, must, refused } from "../assert";
import { signInClient } from "../clients";
import type { ISmokeContext } from "../context";
import { raidPlan } from "../raids";
import {
  lineUpChange,
  lineUpOptions,
  lineUpUndo,
  quillId,
  sortedJoin
} from "./lineUpShared";

export async function runLineUpMoveChecks(ctx: ISmokeContext): Promise<void> {
  const { check, member, leader, origin, barrowId } = ctx;

  await check(
    "line-up edits: a member gets no options and cannot change a place",
    async () => {
      const me = await quillId(member, barrowId);

      await refused(
        lineUpOptions(member, barrowId, me),
        "a member reading the options"
      );
      await refused(
        lineUpChange(member, barrowId, me, { kind: "sit" }),
        "a member changing a place"
      );
    }
  );
  await check(
    "line-up edits: a helper moves players between groups, not roles",
    async () => {
      const helper = await signInClient(origin, "Mendra");
      const plan = await raidPlan(leader, barrowId);
      const boss = must(plan.detail.bosses[0], "no boss on Barrow Deeps");
      const firstGroup = must(boss.groups[0], "no group on the first boss");
      const player = must(
        firstGroup.members[0],
        "no player in the first group"
      ).id;

      await refused(
        lineUpChange(helper, barrowId, player, { kind: "sit" }),
        "a helper sitting a player out"
      );
      const target = boss.groups.find((g) => g.number !== firstGroup.number);

      // one group only on this boss: nothing to move to
      if (target === undefined) {
        return;
      }

      // a full group takes the mover only with a named swap partner, who is the one player who changes group besides the mover
      const swap =
        target.members.length >= 5
          ? must(target.members[0], "no swap partner in the target group").id
          : undefined;
      const res = await lineUpChange(helper, barrowId, player, {
        kind: "group",
        party: target.number,
        ...(swap !== undefined ? { swapWith: swap } : {})
      });
      const moved = sortedJoin([player, ...(swap !== undefined ? [swap] : [])]);

      assert(
        sortedJoin(res.changed.map((c) => c.characterId)) === moved,
        "the group move changed players other than the mover and the swap partner"
      );
      await lineUpUndo(helper, barrowId, res.undo);
    }
  );
  await check(
    "line-up edits: a full group needs a named swap partner; a swap moves exactly the two",
    async () => {
      const plan = await raidPlan(leader, barrowId);
      const boss = must(plan.detail.bosses[0], "no boss on Barrow Deeps");
      const full = boss.groups.find((g) => g.members.length >= 5);
      const otherGroup = boss.groups.find((g) => g !== full);

      // no full group on this boss: nothing to test
      if (full === undefined || otherGroup === undefined) {
        return;
      }

      const mover = must(
        otherGroup.members[0],
        "no player in the other group"
      ).id;
      const partner = must(full.members[0], "no player in the full group").id;

      await refused(
        lineUpChange(leader, barrowId, mover, {
          kind: "group",
          party: full.number
        }),
        "a move into a full group with no swap partner"
      );
      const res = await lineUpChange(leader, barrowId, mover, {
        kind: "group",
        party: full.number,
        swapWith: partner
      });
      const expected = sortedJoin([mover, partner]);

      assert(
        sortedJoin(res.changed.map((c) => c.characterId)) === expected,
        `the swap moved players other than the two: expected ${expected}, got ${JSON.stringify(res.changed)}; groups before ${JSON.stringify(boss.groups.map((g) => g.members.map((m) => m.id)))}`
      );
      await lineUpUndo(leader, barrowId, res.undo);
    }
  );
}
