import type { ReactNode } from "react";

export interface IPageHeroProps {
  /** The picture's name: public/<art>.jpg. */
  art: string;
  wide?: boolean;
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
