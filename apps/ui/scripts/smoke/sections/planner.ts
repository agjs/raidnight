/*
 * Checks for what the planner shows now: scheduled raid ids, the fill sentence, past raids, and the "Why?" answers.
 */
import { unwrap } from "@/lib/api/client";
import { nowMs } from "@/lib/time/now";

import { toWhyAnswer } from "@/features/you/You.page.utils";

import { assert, must } from "../assert";
import type { ISmokeContext } from "../context";
import { myPage } from "../myPage";
import { calendarRows, raidPlan } from "../raids";

const THREE_HOURS_MS = 3 * 3_600_000;

export async function runPlannerChecks(ctx: ISmokeContext): Promise<void> {
  const { check, member } = ctx;

  await check(
    "listRaids: every scheduled raid by id, finished ones marked",
    async () => {
      const rows = await unwrap(member.GET("/api/scheduled-raids"));
      const raids = rows.map((r) => ({
        ...r,
        finished:
          r.status === "done" ||
          new Date(r.startsAt).getTime() < nowMs() - THREE_HOURS_MS
      }));

      assert(raids.length >= 5, "too few raids");
      assert(
        raids.some((r) => r.finished && r.key === "barrow-deeps"),
        "no finished Barrow Deeps raid"
      );
      assert(
        raids.every((r) => typeof r.raidId === "string" && r.raidId.length > 0),
        "raid ids"
      );
    }
  );
  await check(
    "the calendar and the raid page use the same fill sentence",
    async () => {
      const rows = await calendarRows(member);
      const barrow = rows.find((r) => r.key === "barrow-deeps");

      assert(
        barrow !== undefined && barrow.fillSummary.length > 0,
        "calendar has no fill sentence"
      );
      assert(
        !/signed for \d+ spots, so players swap/.test(barrow.fillSummary),
        `old wording: ${barrow.fillSummary}`
      );
      const plan = await raidPlan(member, barrow.raidId);

      assert(
        plan.fillSummary === barrow.fillSummary,
        `${plan.fillSummary} vs ${barrow.fillSummary}`
      );
    }
  );
  await check(
    "Your page: past raids are finished raids with what happened and the sit-outs",
    async () => {
      const page = await myPage(member);

      assert(page.past.length >= 6, `past raids: ${String(page.past.length)}`);
      assert(
        page.attended.attended <= page.attended.of,
        `attended ${String(page.attended.attended)} of ${String(page.attended.of)}`
      );
      assert(
        page.past.some((p) => p.outcome.startsWith("Benched")),
        "no benched raid in the history"
      );
      assert(
        page.past.some((p) => p.outcome.includes("sat out 2 of")),
        "no sit-out count in the history"
      );
      assert(
        page.past.every((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.date)),
        "past dates are calendar dates"
      );
    }
  );
  await check(
    '"Why?" for a decision about Quill: the title, the explanation and the numbers',
    async () => {
      const page = await myPage(member);
      const roster = must(
        page.decisions.find((d) => d.title.startsWith("Benched")),
        "no benched decision for Quill"
      );
      const why = toWhyAnswer(
        await unwrap(
          member.GET("/api/me/decisions/{id}/why", {
            params: { path: { id: roster.id } }
          })
        )
      );

      assert(
        why.title.length > 0 && why.paragraphs.length >= 2,
        "why has no explanation"
      );
      assert(
        why.paragraphs.some((p) => /lowest|score/i.test(p)),
        "why does not name the scores"
      );
      assert(
        why.numbers.some((n) => n.label === "Score"),
        "why has no score number"
      );
    }
  );
}
