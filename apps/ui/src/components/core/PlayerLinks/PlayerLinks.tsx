/**
 * Several names in a sentence: "Mendra, Sprig and Vexa", each a link.
 */
import { PlayerLink } from "@/components/core/PlayerLink/PlayerLink";
import { usePlayerLinkParts } from "@/components/core/PlayerLinks/PlayerLinks.hooks";
import type { IPlayerLinksProps } from "@/components/core/PlayerLinks/PlayerLinks.types";

export function PlayerLinks({ names }: IPlayerLinksProps) {
  const parts = usePlayerLinkParts(names);
  const items = parts.map((part) => (
    <span key={part.name}>
      {part.separator}
      <PlayerLink name={part.name} />
    </span>
  ));

  return <>{items}</>;
}

export default PlayerLinks;
