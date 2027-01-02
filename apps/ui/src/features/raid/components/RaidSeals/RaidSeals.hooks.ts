import {
  ASKING_SEALS,
  OWN_SEALS
} from "@/features/raid/components/RaidSeals/RaidSeals.constants";
import type {
  IRaidSeal,
  IRaidSealsProps
} from "@/features/raid/components/RaidSeals/RaidSeals.types";
import { sealsOf } from "@/features/raid/components/RaidSeals/RaidSeals.utils";

export function useRaidSeals(props: IRaidSealsProps): IRaidSeal[] {
  const isElsewhere = props.plan.teams?.inOther === true;

  // what is settled needs no words: only what is still open is said, and the reader's own night and record
  return sealsOf(props).filter(
    (seal) =>
      (seal.className !== "g" || OWN_SEALS.has(seal.key)) &&
      !(isElsewhere && ASKING_SEALS.has(seal.key))
  );
}
