import { useSpecs } from "@/lib/catalog/Catalog.queries";
import type { IPlayerProfile } from "@/lib/character/Character.types";

import type { IProfileHeadView } from "@/components/core/ProfileHead/ProfileHead.types";
import { profileHeadLines } from "@/components/core/ProfileHead/ProfileHead.utils";
import { hasText } from "@/components/core/ProfilePage/ProfilePage.utils";

/** The heading's words for a profile, with spec names from the game's list. */
export function useProfileHeadView(profile: IPlayerProfile): IProfileHeadView {
  const { data: specs } = useSpecs();
  const specName = specs?.find((spec) => spec.id === profile.spec)?.name;
  const secondName = specs?.find(
    (spec) => spec.id === profile.secondSpec
  )?.name;
  const avatar = profile.game?.avatarUrl;
  const avatarUrl = hasText(avatar) ? avatar : null;

  return profileHeadLines(profile, specName, secondName, avatarUrl);
}
