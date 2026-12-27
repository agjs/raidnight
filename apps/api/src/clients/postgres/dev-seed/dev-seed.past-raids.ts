import { requireAt } from "../../../lib/collections/require";
import { type IStoredRoster } from "../../../lib/explain/explain.types";
import {
  BUILTIN_PRESETS,
  factorValues,
  scoreOf,
} from "../../../lib/priorities/priorities";
import { type Weights } from "../../../lib/priorities/priorities.types";
import { zonedToInstant } from "../../../lib/time/time";
import { type ITransaction } from "../connection";
import * as schema from "../schema";
import { TZ } from "./dev-seed.constants";
import {
  type ISampleCast,
  characterIdOf,
  mainRoleOf,
  userIdOf,
} from "./dev-seed.context";
import { bossesOf, insertScheduledRaid } from "./dev-seed.raids";
import { insertPlanRows } from "./dev-seed.plan-rows";
import { BARROW10, NAMES } from "./dev-seed.sample-data";

interface IHistory {
  attended: number;
  of: number;
  benched: number;
}

type IHistories = Map<string, IHistory>;

interface IPastRaid {
  key: string;
  when: number;
  len: number;
  leader: string;
  size: number;
  roster: string[];
  benched?: string[];
  results?: Record<string, "no_show">;
  sits?: Record<number, string[]>;
}

const NO_HISTORY: IHistory = { attended: 0, of: 0, benched: 0 };

const balancedWeights: Weights = BUILTIN_PRESETS[0].weights;

function historyOf(histories: IHistories, name: string): IHistory {
  return histories.get(name) ?? NO_HISTORY;
}

/** The score a player had before a raid, from the facts stored up to then. */
function scoreBefore(histories: IHistories, name: string): number {
  const history = historyOf(histories, name);

  return scoreOf(
    factorValues(
      {
        benched: history.benched,
        attended: history.attended,
        of: history.of,
        gear: null,
        roleShort: false,
      },
      null
    ),
    balancedWeights
  );
}

function factorsBefore(
  histories: IHistories,
  roster: string[],
  cast: ISampleCast
) {
  return Object.fromEntries(
    roster.map((name) => {
      const history = historyOf(histories, name);

      return [
        characterIdOf(cast, name),
        {
          benched: history.benched,
          attended: history.attended,
          of: history.of,
          roleShort: false,
        },
      ];
    })
  );
}

function sitsOfRaid(past: IPastRaid): Map<number, Set<string>> {
  return new Map(
    Object.entries(past.sits ?? {}).map(([position, names]) => [
      Number(position),
      new Set(names),
    ])
  );
}

function candidatesOf(
  past: IPastRaid,
  benched: Set<string>,
  histories: IHistories,
  cast: ISampleCast
) {
  return past.roster.map((name) => ({
    id: characterIdOf(cast, name),
    name,
    score: scoreBefore(histories, name),
    main: mainRoleOf(cast, name),
    pinned: null,
    outcome: benched.has(name) ? ("benched" as const) : ("in" as const),
  }));
}

function attendanceOf(
  past: IPastRaid,
  raidId: string,
  benched: Set<string>,
  cast: ISampleCast
) {
  return past.roster
    .filter((name) => !benched.has(name))
    .map((name) => ({
      raidId,
      characterId: characterIdOf(cast, name),
      result: past.results?.[name] ?? ("attended" as const),
      markedByUserId: null,
    }));
}

function sittingPlanRows(
  past: IPastRaid,
  raidId: string,
  bosses: { id: number; position: number }[],
  sits: Map<number, Set<string>>,
  benched: Set<string>,
  cast: ISampleCast
) {
  return bosses.flatMap((boss) => {
    const sitting = sits.get(boss.position) ?? new Set<string>();

    return past.roster
      .filter((name) => !benched.has(name))
      .map((name) => ({
        raidId,
        bossId: boss.id,
        characterId: characterIdOf(cast, name),
        role: sitting.has(name) ? ("out" as const) : mainRoleOf(cast, name),
        partyNumber: null,
        protected: false,
      }));
  });
}

function storedRosterOf(
  past: IPastRaid,
  benched: Set<string>,
  bosses: { position: number; name: string }[],
  sits: Map<number, Set<string>>,
  candidates: ReturnType<typeof candidatesOf>,
  histories: IHistories,
  cast: ISampleCast
): IStoredRoster {
  const playing = candidates.filter(
    (candidate) => candidate.outcome === "in"
  ).length;

  return {
    kind: "roster",
    size: past.size,
    capacity: past.size + Math.floor(past.size * 0.3),
    overflowPct: 30,
    signed: past.roster.length,
    playing,
    benched: benched.size,
    rules: [
      `${playing} play for ${past.size} spots${benched.size > 0 ? `, ${benched.size} on the bench` : ""}`,
    ],
    candidates,
    quotas: {},
    bosses: bosses.map((boss) => ({
      index: boss.position - 1,
      name: boss.name,
      sitting: [...(sits.get(boss.position) ?? [])].map((name) =>
        characterIdOf(cast, name)
      ),
    })),
    priorities: {
      weights: balancedWeights,
      longestWaitSpots: 2,
      longestWaitPinned: [],
    },
    factors: factorsBefore(histories, past.roster, cast),
    names: Object.fromEntries(
      past.roster.map((name) => [characterIdOf(cast, name), name])
    ),
  };
}

/** Adds one raid to each rostered player's record: the bench and the attendance count. */
function recordHistory(
  histories: IHistories,
  past: IPastRaid,
  benched: Set<string>
): void {
  for (const name of past.roster) {
    const history = historyOf(histories, name);
    const result = past.results?.[name] ?? "attended";
    const attended = benched.has(name) || result !== "attended" ? 0 : 1;

    histories.set(name, {
      of: history.of + 1,
      attended: history.attended + attended,
      benched: history.benched + (benched.has(name) ? 1 : 0),
    });
  }
}

async function writePastRaid(
  tx: ITransaction,
  cast: ISampleCast,
  past: IPastRaid,
  histories: IHistories
): Promise<void> {
  const raidId = await insertScheduledRaid(tx, cast.communityId, {
    key: past.key,
    startsAt: past.when,
    lengthHours: past.len,
    status: "done",
    leaderUserId: past.leader,
    options: 1,
  });
  const bosses = await bossesOf(tx, past.key);
  const benched = new Set(past.benched ?? []);
  const sits = sitsOfRaid(past);
  const candidates = candidatesOf(past, benched, histories, cast);

  const attendance = attendanceOf(past, raidId, benched, cast);

  if (attendance.length > 0) {
    await tx.insert(schema.attendanceRecords).values(attendance);
  }

  await tx.insert(schema.raidRoster).values(
    past.roster.map((name) => ({
      raidId,
      characterId: characterIdOf(cast, name),
      benched: benched.has(name),
      pinned: null,
    }))
  );
  await insertPlanRows(
    tx,
    sittingPlanRows(past, raidId, bosses, sits, benched, cast)
  );

  const stored = storedRosterOf(
    past,
    benched,
    bosses,
    sits,
    candidates,
    histories,
    cast
  );

  await tx.insert(schema.decisions).values(
    candidates.map((candidate) => ({
      raidId,
      kind: "roster",
      subjectCharacterId: candidate.id,
      record: { ...stored },
    }))
  );

  recordHistory(histories, past, benched);
}

function pastRaidsOf(
  at: (year: number, month: number, day: number, hour: number) => number,
  cast: ISampleCast
): IPastRaid[] {
  const brakk = userIdOf(cast, "Brakk");
  const vexa = userIdOf(cast, "Vexa");
  const roster27 = NAMES.slice(0, 27);

  return [
    {
      key: "barrow-deeps",
      when: at(2026, 11, 29, 20),
      len: 3,
      leader: brakk,
      size: 10,
      roster: BARROW10,
      results: { Quill: "no_show" },
    },
    {
      key: "barrow-deeps",
      when: at(2026, 12, 2, 20),
      len: 3,
      leader: brakk,
      size: 10,
      roster: [
        ...BARROW10,
        requireAt(NAMES, 26, "a sample name"),
        requireAt(NAMES, 27, "a sample name"),
      ],
    },
    {
      key: "hyjal-summit",
      when: at(2026, 12, 6, 20),
      len: 3,
      leader: vexa,
      size: 20,
      roster: NAMES.slice(0, 26),
    },
    {
      key: "hyjal-summit",
      when: at(2026, 12, 10, 20),
      len: 3,
      leader: vexa,
      size: 20,
      roster: roster27,
      benched: ["Quill"],
    },
    {
      key: "barrow-deeps",
      when: at(2026, 12, 13, 20),
      len: 3,
      leader: brakk,
      size: 10,
      roster: BARROW10,
    },
    {
      key: "onyxias-lair",
      when: at(2026, 12, 16, 21),
      len: 2,
      leader: brakk,
      size: 40,
      roster: NAMES.slice(0, 40),
    },
    {
      key: "barrow-deeps",
      when: at(2026, 12, 20, 20),
      len: 3,
      leader: brakk,
      size: 10,
      roster: BARROW10,
      sits: { 3: ["Quill", "Thistle"], 6: ["Quill", "Dunmar"] },
    },
  ];
}

/*
 * The raids before today, as Quill's record. Each player's score is the real factor values over the history so
 * far, so "Why?" names numbers that match the stored facts. The bench and sit-outs are written as the sample's
 * outcome, not rerun through the planner.
 */
export async function writePastRaids(
  tx: ITransaction,
  cast: ISampleCast
): Promise<void> {
  const histories: IHistories = new Map();
  const at = (year: number, month: number, day: number, hour: number) =>
    zonedToInstant(TZ, year, month, day, hour);

  for (const raid of pastRaidsOf(at, cast)) {
    await writePastRaid(tx, cast, raid, histories);
  }
}
