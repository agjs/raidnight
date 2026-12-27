/*
 * Signed-in checks for the member: who is listed, the session, the spec list, the character and the calendar.
 */
import { unwrap } from "@/lib/api/client";
import { classOf } from "@/lib/game/Game.utils";
import { roleOfSpec } from "@/lib/game/specs";
import { localDate } from "@/lib/time/dates.local";
import { nowMs } from "@/lib/time/now";
import { WEEKDAYS } from "@/lib/time/weekdays.constants";

import { assert } from "../assert";
import type { TSmokeClient } from "../clients";
import { ROLES } from "../config";
import type { ISmokeContext } from "../context";
import { character, myPage } from "../myPage";
import { calendarRows } from "../raids";
import { session } from "../session";

async function usualSlots(api: TSmokeClient) {
  const { slots } = await unwrap(api.GET("/api/me/usual-times"));

  return slots.map((s) => ({ weekday: s.weekday, minute: s.minute }));
}

/** Adds the quarter of an hour to the usual week, or takes it out when it is there. */
async function toggleUsualSlot(
  api: TSmokeClient,
  slot: { weekday: number; minute: number }
) {
  const current = await usualSlots(api);
  const others = current.filter(
    (s) => s.weekday !== slot.weekday || s.minute !== slot.minute
  );
  const slots = others.length === current.length ? [...current, slot] : others;

  await api.PUT("/api/me/usual-times", { body: { slots } });

  return slots;
}

/** Writes the character back as the setup screens save it. */
async function saveCharacter(
  api: TSmokeClient,
  c: Awaited<ReturnType<typeof character>>
): Promise<void> {
  const [, spec] = c.spec.split("/");
  const secondSpec = c.secondSpec?.split("/")[1] ?? null;

  await api.PUT("/api/me/character", {
    body: {
      firstName: c.firstName,
      surname: c.surname,
      region: c.region,
      faction: c.faction,
      class: classOf(c.cls),
      mainRole: roleOfSpec(c.spec),
      secondSpec,
      switchOk: Boolean(secondSpec),
      spec: spec ?? ""
    }
  });
}

export async function runSessionChecks(ctx: ISmokeContext): Promise<void> {
  const { check, member, leader } = ctx;

  await check("devUsers lists the four sample users", async () => {
    const users = await unwrap(member.GET("/api/dev/users"));

    for (const name of ["Brakk", "Vexa", "Mendra", "Quill"]) {
      assert(
        users.some((u) => u.displayName === name),
        `missing ${name}`
      );
    }
  });
  await check(
    "getSession: Quill is signed in, set up, not a leader",
    async () => {
      const s = await session(member);

      assert(s.signedIn && s.setupDone && !s.isLeader, JSON.stringify(s));
    }
  );
  await check("getSession: Vexa is a leader", async () => {
    assert((await session(leader)).isLeader, "Vexa should be a leader");
  });
  await check("listSpecs: 28 specs with a raid role each", async () => {
    const catalog = await unwrap(member.GET("/api/catalog"));
    const specs = catalog.specs.map((x) => ({
      id: x.id,
      role: roleOfSpec(x.id)
    }));

    assert(specs.length === 28, `got ${String(specs.length)}`);

    for (const sp of specs) {
      assert(
        ROLES.includes(sp.role) && sp.id.includes("/"),
        `bad spec ${sp.id}`
      );
    }
  });
  await check(
    "getCharacter: Quill has a class, a spec of that class, and no second spec",
    async () => {
      const c = await character(member);

      assert(
        c.firstName === "Quill" &&
          c.spec.startsWith(`${c.cls.toLowerCase()}/`) &&
          c.secondSpec === null,
        JSON.stringify(c)
      );
    }
  );
  await check(
    "saveCharacter writes Quill's character back unchanged",
    async () => {
      const c = await character(member);

      await saveCharacter(member, c);
      assert(
        JSON.stringify(await character(member)) === JSON.stringify(c),
        "character changed"
      );
    }
  );
  await check(
    "toggleUsualSlot adds and removes one quarter of an hour",
    async () => {
      const sunday = WEEKDAYS.indexOf("Sun");
      const slot = { weekday: sunday, minute: 210 };
      const added = await toggleUsualSlot(member, slot);

      assert(
        added.some((s) => s.weekday === sunday && s.minute === 210),
        "slot not added"
      );
      const removed = await toggleUsualSlot(member, slot);

      assert(
        !removed.some((s) => s.weekday === sunday && s.minute === 210),
        "slot not removed"
      );
    }
  );
  await check(
    "getCalendar: raids with standing, month, today, usual times",
    async () => {
      const [raids, usual, page] = await Promise.all([
        calendarRows(member),
        usualSlots(member),
        unwrap(member.GET("/api/me/page")),
        unwrap(member.GET("/api/me/overrides"))
      ]);
      const today = localDate(new Date(nowMs()));
      const month = today.slice(0, 7);

      assert(raids.length >= 2, "expected the upcoming raids");
      assert(
        /^\d{4}-\d{2}$/.test(month) && /^\d{4}-\d{2}-\d{2}$/.test(today),
        "bad month or today"
      );

      for (const r of raids) {
        assert(
          ["in", "out", "free", "busy"].includes(r.yourStanding),
          `bad standing ${r.yourStanding}`
        );
      }

      assert(
        Array.isArray(usual) && Array.isArray(page.past),
        "usual or pastDays missing"
      );
    }
  );
  await check(
    "getMyPage: character, attendance facts, past raids, decisions",
    async () => {
      const page = await myPage(member);

      assert(page.character.firstName === "Quill", "wrong character");
      assert(
        typeof page.attended.of === "number" &&
          Array.isArray(page.past) &&
          Array.isArray(page.decisions),
        "bad page"
      );
      assert(typeof page.gear.roleAverage === "number", "no ranged average");
    }
  );
}
