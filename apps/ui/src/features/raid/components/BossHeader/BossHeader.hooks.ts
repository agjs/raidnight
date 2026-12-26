import type {
  IBossHeaderProps,
  IBossHeaderView
} from "@/features/raid/components/BossHeader/BossHeader.types";

export function useBossHeader({
  mode,
  guideUrl
}: IBossHeaderProps): IBossHeaderView {
  const isRoles = mode === "roles";

  return {
    rolesPressed: isRoles,
    groupsPressed: !isRoles,
    // as the page always did: an empty address shows no guide link
    guideUrl: guideUrl === null || guideUrl === "" ? null : guideUrl
  };
}
