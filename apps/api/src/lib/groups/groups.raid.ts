import { ORDER, SLOT_PHRASE } from "./groups.constants";
import { EFFECTS } from "./groups.effects";
import { specOf } from "./groups.kit";
import { type IModel, type ISeated } from "./groups.model";
import { gainOf } from "./groups.profiles";
import { type Basis, type IEffect, type IMissingEffect } from "./groups.types";
import { PARTY_WEIGHTS, RAID_WEIGHTS } from "./groups.weights.constants";

// A raid-wide effect and the player who runs it.
export interface ICover {
  effect: IEffect;
  provider: number;
  basis: Basis;
  gains: number;
}

// A raid-wide effect that is not counted: it depends on something the planner cannot see, or adds nothing.
export interface ISpare {
  effect: IEffect;
  provider: number;
  gains: number;
  // the covered effect it adds nothing to
  sameAs: IEffect | null;
}

export interface IRaidCover {
  covered: ICover[];
  // possible if the provider has what the effect needs
  options: ISpare[];
  // running, but the same as an effect already covered
  duplicates: ISpare[];
  missing: IMissingEffect[];
  // "player index|slot" of every slot a raid-wide effect uses: not free for a party effect
  taken: ReadonlySet<string>;
}

interface IWanted {
  effect: IEffect;
  value: number;
  gains: number;
  providers: ISeated[];
}

const slotKey = (provider: number, slot: string): string =>
  `${provider}|${slot}`;

// The slot an effect holds while it runs. An effect on a cooldown stands in its slot only for a moment.
export function heldSlot(effect: IEffect): string | null {
  return effect.uptime === "always" ? effect.slot : null;
}

// The place one provider gives an effect: their slot, or a place of its own when the effect needs none.
function placeOf(effect: IEffect, provider: number): string {
  return slotKey(provider, heldSlot(effect) ?? effect.id);
}

function basisOf(seated: ISeated, effect: IEffect): Basis | undefined {
  return seated.brought.find((entry) => entry.effect.id === effect.id)?.basis;
}

// How many party effects the provider would give up by using this slot for the raid.
function partyChoicesIn(seated: ISeated, slot: string | null): number {
  return slot === null
    ? 0
    : seated.brought.filter(
        (entry) =>
          entry.effect.scoring === "party" && heldSlot(entry.effect) === slot
      ).length;
}

/*
 * Who is asked first: a player who gains from the effect stands with the others who do (a melee shaman drops the
 * melee totems), then a player we are sure has it, then one who gives up the least for their own party.
 */
function preferenceOf(effect: IEffect, seated: ISeated): number[] {
  const stands = gainOf(RAID_WEIGHTS[effect.id], seated.profiles) > 0 ? 0 : 1;
  const sure = basisOf(seated, effect) === "assumed" ? 1 : 0;

  return [
    stands,
    sure,
    partyChoicesIn(seated, heldSlot(effect)),
    ORDER[seated.player.role],
    seated.index,
  ];
}

function byPreference(effect: IEffect) {
  return (left: ISeated, right: ISeated): number => {
    const leftKey = preferenceOf(effect, left);
    const rightKey = preferenceOf(effect, right);
    const differs = leftKey.findIndex(
      (value, index) => value !== rightKey[index]
    );

    return differs < 0 ? 0 : (leftKey[differs] ?? 0) - (rightKey[differs] ?? 0);
  };
}

function wantedOf(model: IModel, effect: IEffect): IWanted {
  const gains = model.players.map((seated) =>
    gainOf(RAID_WEIGHTS[effect.id], seated.profiles)
  );

  return {
    effect,
    value: gains.reduce((sum, gain) => sum + gain, 0),
    gains: gains.filter((gain) => gain > 0).length,
    providers: model.players
      .filter((seated) => basisOf(seated, effect) !== undefined)
      .sort(byPreference(effect)),
  };
}

/*
 * Gives `wanted` a place: a free one if a provider has one, otherwise the place of an effect that can move to
 * another provider. The effects are tried from the most valuable down, and an effect once placed is never dropped,
 * only moved: that gives the set of covered effects with the highest total value.
 */
function place(
  wanted: IWanted,
  holder: Map<string, IWanted>,
  seen: Set<string>
): boolean {
  const keys = wanted.providers.map((provider) =>
    placeOf(wanted.effect, provider.index)
  );
  const free = keys.find((key) => !holder.has(key));

  if (free !== undefined) {
    holder.set(free, wanted);

    return true;
  }

  for (const key of keys) {
    const current = holder.get(key);

    if (seen.has(key) || current === undefined) {
      continue;
    }

    seen.add(key);

    if (place(current, holder, seen)) {
      holder.set(key, wanted);

      return true;
    }
  }

  return false;
}

const lower = (text: string): string => text.toLowerCase();

// "feral" as it is written in a sentence: "Feral"
const titled = (spec: string): string =>
  spec.charAt(0).toUpperCase() + spec.slice(1).replace("_", " ");

// "no shaman", "no shaman free for an Air totem", "no Balance druid", "no hunter with Trueshot Aura"
function reasonFor(model: IModel, wanted: IWanted): string {
  const { effect } = wanted;
  const cls = lower(effect.cls);
  const ofClass = model.players.filter(
    (seated) => seated.player.cls === effect.cls
  );

  if (ofClass.length === 0) {
    return `no ${cls}`;
  }

  if (wanted.providers.length > 0) {
    return `no ${cls} free for ${SLOT_PHRASE[effect.slot ?? ""] ?? "it"}`;
  }

  const [spec] = effect.specs;
  const hasSpec = ofClass.some((seated) =>
    effect.specs.includes(specOf(seated.player) ?? "")
  );

  return spec !== undefined && !hasSpec
    ? `no ${titled(spec)} ${cls}`
    : `no ${cls} with ${effect.talent?.name ?? effect.name}`;
}

// The buffs cast before the pull: missing only when nobody of the class is in the line-up.
function missingLong(model: IModel): IMissingEffect[] {
  return EFFECTS.filter(
    (effect) =>
      effect.scoring === "long" &&
      !model.players.some((seated) => seated.player.cls === effect.cls) &&
      model.players.some((seated) =>
        seated.profiles.some((profile) => effect.benefits.includes(profile))
      )
  ).map((effect) => ({
    id: effect.id,
    name: effect.name,
    gives: effect.gives,
    numbers: effect.numbers,
    reason: `no ${lower(effect.cls)}`,
  }));
}

const spareOf = (wanted: IWanted, sameAs: IEffect | null): ISpare[] =>
  wanted.providers.slice(0, 1).map((provider) => ({
    effect: wanted.effect,
    provider: provider.index,
    gains: wanted.gains,
    sameAs,
  }));

/*
 * Which player runs which raid-wide effect. One player gives one effect per slot, so two Air totems need two
 * shamans. Effects nobody in the line-up gains from are left out. An effect that needs something the planner
 * cannot see (a wolf that knows Furious Howl) is never covered, only offered. Of effects that do not add to each
 * other (Windfury and Flametongue totems on the same melee, the two crit auras) the most valuable is covered and
 * the others are not counted.
 */
export function coverRaid(model: IModel): IRaidCover {
  const wanted = EFFECTS.filter((effect) => effect.scoring === "raid")
    .map((effect) => wantedOf(model, effect))
    .filter((entry) => entry.value > 0)
    .sort((left, right) => right.value - left.value);
  const holder = new Map<string, IWanted>();
  const missing: IWanted[] = [];
  const duplicates: ISpare[] = [];
  const isHeld = (entry: IWanted): boolean =>
    [...holder.values()].includes(entry);

  for (const entry of wanted.filter((item) => item.effect.needs === null)) {
    const same = wanted.find(
      (other) =>
        entry.effect.overlap !== null &&
        other.effect.overlap === entry.effect.overlap &&
        isHeld(other)
    );

    if (same !== undefined) {
      duplicates.push(
        ...(entry.effect.innate ? spareOf(entry, same.effect) : [])
      );
    } else if (!place(entry, holder, new Set<string>())) {
      missing.push(entry);
    }
  }

  const covered = [...holder].map(([key, entry]): ICover => {
    const provider = Number(key.slice(0, key.indexOf("|")));
    const seated = model.players[provider];

    return {
      effect: entry.effect,
      provider,
      basis:
        (seated === undefined ? undefined : basisOf(seated, entry.effect)) ??
        "known",
      gains: entry.gains,
    };
  });

  return {
    covered: covered.sort(
      (left, right) =>
        wanted.findIndex((entry) => entry.effect.id === left.effect.id) -
        wanted.findIndex((entry) => entry.effect.id === right.effect.id)
    ),
    options: wanted
      .filter((entry) => entry.effect.needs !== null)
      .flatMap((entry) => spareOf(entry, null)),
    duplicates,
    missing: [
      ...missing.map((entry) => ({
        id: entry.effect.id,
        name: entry.effect.name,
        gives: entry.effect.gives,
        numbers: entry.effect.numbers,
        reason: reasonFor(model, entry),
      })),
      ...missingLong(model),
    ],
    taken: new Set(
      covered.flatMap((cover) => {
        const slot = heldSlot(cover.effect);

        return slot === null ? [] : [slotKey(cover.provider, slot)];
      })
    ),
  };
}

// Whether a raid-wide effect already uses the slot this party effect would need.
export function isTaken(
  taken: ReadonlySet<string>,
  provider: number,
  effect: IEffect
): boolean {
  const slot = heldSlot(effect);

  return slot !== null && taken.has(slotKey(provider, slot));
}

// Whether a party effect is one the optimiser arranges parties around.
export function isPartyScored(effect: IEffect): boolean {
  return effect.scoring === "party" && PARTY_WEIGHTS[effect.id] !== undefined;
}
