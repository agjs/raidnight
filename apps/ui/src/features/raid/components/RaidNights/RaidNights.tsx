/*
 * One line under a raid's date when it is played over several nights: which night this is, how many bosses are
 * already down, and the way to the nights around it.
 */
import { Link } from "react-router-dom";

import { useRaidNights } from "@/features/raid/components/RaidNights/RaidNights.hooks";
import type { IRaidNightsProps } from "@/features/raid/components/RaidNights/RaidNights.types";

export function RaidNights(props: IRaidNightsProps) {
  const view = useRaidNights(props);

  if (view === null) {
    return null;
  }

  const links = view.links.map((link) => (
    <Link key={link.to} to={link.to}>
      {link.text}
    </Link>
  ));

  return (
    <p className='mt-1.5 mb-0 flex flex-wrap gap-x-[18px] gap-y-1 text-[13px] text-fg-soft [text-shadow:0_1px_14px_rgba(0,0,0,.85)]'>
      {view.text !== null && <span>{view.text}</span>}
      {links}
    </p>
  );
}

export default RaidNights;
