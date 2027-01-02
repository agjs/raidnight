import { useState } from "react";

import { cn } from "@/lib/classnames/cn";

import {
  CONTENT_CLASS,
  HEADER_BARE_CLASS,
  HEADER_BROAD_CLASS,
  HEADER_CLASS,
  HEADER_WITH_ART_CLASS,
  HERO_ART_BROAD_CLASS,
  HERO_ART_CLASS,
  HERO_ART_USUAL_CLASS,
  TEXT_CLASS
} from "@/components/core/PageHero/PageHero.constants";
import type { IPageHeroView } from "@/components/core/PageHero/PageHero.types";

/**
 * The picture is remembered per name, so a page that changes its picture is not left bare by an earlier missing one.
 */
export function usePageHero(
  art: string,
  wide: boolean,
  broad: boolean
): IPageHeroView {
  const [gone, setGone] = useState<string | null>(null);
  const missing = gone === art;

  return {
    showArt: !missing,
    artSrc: `/${art}.jpg`,
    headerClass: cn(
      HEADER_CLASS,
      missing ? HEADER_BARE_CLASS : HEADER_WITH_ART_CLASS,
      broad && !missing && HEADER_BROAD_CLASS
    ),
    artClass: cn(
      HERO_ART_CLASS,
      broad ? HERO_ART_BROAD_CLASS : HERO_ART_USUAL_CLASS
    ),
    textClass: cn(
      TEXT_CLASS,
      wide ? "max-w-[640px]" : "max-w-[470px]",
      CONTENT_CLASS
    ),
    onArtError: () => {
      setGone(art);
    }
  };
}
