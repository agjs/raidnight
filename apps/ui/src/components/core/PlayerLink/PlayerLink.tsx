/**
 * A player's name, wherever it is shown: in their class colour, and a link to their profile. The player is found
 * by their character id when the caller has it, otherwise by name. Someone who has left, or was never a member,
 * stays plain text: in their class colour when the caller knows the class.
 */
import { Link } from "react-router-dom";

import { usePlayerLink } from "@/components/core/PlayerLink/PlayerLink.hooks";
import type { IPlayerLinkProps } from "@/components/core/PlayerLink/PlayerLink.types";

export function PlayerLink({ name, characterId, cls }: IPlayerLinkProps) {
  const view = usePlayerLink(name, characterId, cls);

  if (!view.linked) {
    return view.colour === undefined ? (
      <b>{name}</b>
    ) : (
      <b style={{ color: view.colour }}>{name}</b>
    );
  }

  return (
    <Link
      className='font-bold underline decoration-transparent underline-offset-[3px] hover:decoration-current'
      to={view.to}
      style={{ color: view.colour }}
    >
      {name}
    </Link>
  );
}

export default PlayerLink;
