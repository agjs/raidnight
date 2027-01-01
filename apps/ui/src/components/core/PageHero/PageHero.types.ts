import type { ReactNode } from "react";

export interface IPageHeroProps {
  /** The picture's name: public/<art>.jpg. */
  art: string;
  wide?: boolean;
  /** The painting runs across nearly the whole heading, behind its words. */
  broad?: boolean;
  children: ReactNode;
}

export interface IPageHeroView {
  showArt: boolean;
  artSrc: string;
  headerClass: string;
  artClass: string;
  textClass: string;
  onArtError: () => void;
}
