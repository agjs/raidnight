/*
 * Line-up sit-outs on Barrow Deeps: a sit-out that breaks a need is said, a leader's change is pinned and explained, and undo puts it back.
 */
import { assert, must } from "../assert";
import type { ISmokeContext } from "../context";
import { myPage } from "../myPage";
import { raidPlan } from "../raids";
import {
  findYou,
  lineUpChange,
  lineUpOptions,
  lineUpUndo,
  quillId
} from "./lineUpShared";

export async function runLineUpSitOutChecks(ctx: ISmokeContext): Promise<void> {
  const { check, member, leader, barrowId } = ctx;

  await check(
    "line-up edits: a sit-out that breaks a need is said, and goes ahead when sent",
    async () => {
      const plan = await raidPlan(leader, barrowId);
      const boss = must(plan.detail.bosses[0], "no boss on Barrow Deeps");
      const healers = plan.players.filter((p) => p.slots[0] === "healer");
      const need = boss.needs.healer;

      assert(
        healers.length >= need,
        "not enough healers on the first boss to test with"
      );
      const healer = must(healers[0], "no healer on the first boss").id;
      const options = await lineUpOptions(leader, barrowId, healer);
      const sit = options.find((o) => o.title === "Sit out this boss");

      assert(sit !== undefined, "no sit-out option for a healer");

      if (healers.length === need) {
        const left = need - 1;
        const noun = left === 1 ? "healer" : "healers";

        assert(
          sit.breaks.includes(
            `leaves ${String(left)} ${noun} of ${String(need)} needed`
          ),
          `warning: ${sit.breaks.join("; ")}`
        );
      }

      const res = await lineUpChange(leader, barrowId, healer, {
        kind: "sit"
      });

      assert(
        res.changed.some((c) => c.characterId === healer),
        "the sit-out did not apply"
      );
      await lineUpUndo(leader, barrowId, res.undo);
    }
  );
  await check(
    "line-up edits: a leader change is pinned, explained to the player, and undone",
    async () => {
      const me = await quillId(member, barrowId);
      const original = findYou((await raidPlan(member, barrowId)).players)
        .slots[0];
      const res = await lineUpChange(leader, barrowId, me, { kind: "sit" });
      const during = await raidPlan(member, barrowId);

      assert(
        findYou(during.players).slots[0] === "out",
        "Quill is not out after the change"
      );
      assert(
        findYou(during.players).pinned[0] === true,
        "the change is not pinned"
      );
      const page = await myPage(member);

      assert(
        page.decisions.some((d) => d.title === "Sat out by Vexa"),
        'no "Why?" entry naming Vexa'
      );
      await lineUpUndo(leader, barrowId, res.undo);
      const after = await raidPlan(member, barrowId);

      assert(
        findYou(after.players).slots[0] === original,
        "undo did not put Quill back"
      );
    }
  );
}
