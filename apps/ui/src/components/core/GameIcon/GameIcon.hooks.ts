import { useState } from "react";

import {
  iconNameOf,
  iconSource
} from "@/components/core/GameIcon/GameIcon.utils";

interface IGameIconView {
  src: string | null;
  advance: () => void;
  hasName: boolean;
}

/**
 * The picture to show from the game's host. src is null when the host fails to load it, or there is no name.
 */
export function useGameIcon(icon: string | null | undefined): IGameIconView {
  const name = iconNameOf(icon);
  const [host, setHost] = useState(0);
  const src = name === null ? null : iconSource(name, host);

  const advance = () => {
    setHost((current) => current + 1);
  };

  return { src, advance, hasName: name !== null };
}
