import type { toCatalog } from "@/lib/catalog/Catalog.utils";
import { factorsFromServer, weightsFromServer } from "@/lib/raid/Factor.utils";
import { minimumsFromServer } from "@/lib/raid/Raid.server.utils";
import type {
  IBossRequest,
  IBossRequestsBody,
  IPreset,
  IPresetsBody,
  IPriorities,
  IPrioritiesViewBody,
  IRaidRef,
  IReserveState,
  IReservesBody,
  IScheduledRaidsBody
} from "@/lib/raid/Raid.types";
import { localDate, localTime } from "@/lib/time/dates.local";

/** A proposed raid that was never given a time counts as over this long after the start it was proposed for. */
const STALE_PROPOSAL_HOURS = 3;

export function toRaidRefs(
  rows: IScheduledRaidsBody,
  catalog: ReturnType<typeof toCatalog>["raids"],
  now: number
): IRaidRef[] {
  return rows.map((r) => {
    const start = new Date(r.startsAt);

    return {
      raidId: r.raidId,
      key: r.key,
      name: catalog.get(r.key)?.name ?? r.key,
      status: r.status,
      date: localDate(start),
      start: localTime(start),
      // over once it is ended; a raid in progress is not. A proposal nobody confirmed is over hours after its time.
      finished:
        r.status === "done" ||
        (r.status === "proposed" &&
          start.getTime() < now - STALE_PROPOSAL_HOURS * 3_600_000)
    };
  });
}

export function toBossRequests(
  raidId: string,
  rows: IBossRequestsBody
): IBossRequest[] {
  return rows.map((q) => ({
    id: q.id,
    raidId,
    fromName: q.fromName,
    mine: q.mine,
    onBench: q.onBench,
    bossIndex: q.bossPosition - 1,
    replacesName: q.replacesName,
    status: q.status
  }));
}

export function toReserveState(r: IReservesBody): IReserveState {
  return {
    picks: r.picks,
    limit: r.limit,
    perItem: r.perItem,
    started: r.started,
    leaderLock: r.leaderLock,
    locked: r.locked,
    playersWithPicks: r.playersWithPicks
  };
}

export function toPriorities(
  p: IPrioritiesViewBody,
  presets: IPresetsBody
): IPriorities {
  return {
    factors: factorsFromServer(p.factors),
    presets: presets.map((x): IPreset => ({
      id: x.slug,
      name: x.name,
      about: x.about ?? "",
      weights: weightsFromServer(x.weights),
      minimums: minimumsFromServer(x.minimums),
      builtIn: x.builtin
    })),
    defaultPresetId: p.defaultSlug,
    presetId: p.presetSlug,
    weights: weightsFromServer(p.weights),
    minimums: minimumsFromServer(p.minimums)
  };
}

/** The query of the start-time suggestions; no length and no excluded raid are left out. */
export function toStartOptionsQuery(
  raidKey: string,
  lengthHours: number | null,
  except: number | null
) {
  return {
    raidKey,
    hours:
      lengthHours === null || lengthHours === 0
        ? undefined
        : String(lengthHours),
    except: except === null || except === 0 ? undefined : String(except)
  };
}
