/**
 * The link to the player's Armory page, which opens in a new tab.
 */
import { useArmoryLinkHref } from "@/components/core/ArmoryLink/ArmoryLink.hooks";
import type { IArmoryLinkProps } from "@/components/core/ArmoryLink/ArmoryLink.types";
import { COPY } from "@/components/core/ProfilePage/ProfilePage.constants";
import { Icon } from "@/components/ui/Icon/index";

// The small secondary button (the old `.btn.small.steel`).
const ARMORY_LINK =
  "inline-flex min-h-8 w-auto items-center justify-center gap-2 m-0 px-[11px] cursor-pointer rounded-app border border-rule-strong bg-transparent text-[13px] font-bold text-fg no-underline hover:bg-card-raised hover:text-fg disabled:cursor-default disabled:opacity-40 [&_.ico]:size-[15px]";

export function ArmoryLink({ profile }: IArmoryLinkProps) {
  const href = useArmoryLinkHref(profile.armoryUrl);

  return (
    <a className={ARMORY_LINK} href={href} target='_blank' rel='noreferrer'>
      <Icon name='open' />
      {COPY.armory}
    </a>
  );
}

export default ArmoryLink;
