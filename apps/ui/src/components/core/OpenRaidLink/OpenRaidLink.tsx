/**
 * Opens a raid on the tab that needs attention: loot while reserves are still open, otherwise the line-up.
 */
import { Link } from "react-router-dom";

import { useOpenRaidTarget } from "@/components/core/OpenRaidLink/OpenRaidLink.hooks";
import type { IOpenRaidLinkProps } from "@/components/core/OpenRaidLink/OpenRaidLink.types";

export function OpenRaidLink({
  raidId,
  className,
  children
}: IOpenRaidLinkProps) {
  const to = useOpenRaidTarget(raidId);

  return (
    <Link className={className} to={to}>
      {children}
    </Link>
  );
}

export default OpenRaidLink;
