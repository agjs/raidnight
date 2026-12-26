import type { TCraftMaker } from "@/features/lead/components/CraftRecipe/CraftRecipe.types";

export interface ICraftMakersProps {
  makers: TCraftMaker[];
}

export interface ICraftMakerLinkView {
  key: string;
  to: string;
  name: string;
  colour: string | undefined;
}

export interface ICraftMakersView {
  className: string;
  links: ICraftMakerLinkView[];
  hasMore: boolean;
  isExpanded: boolean;
  toggleLabel: string;
  onToggle: () => void;
}

export interface ICraftMakersViewProps {
  view: ICraftMakersView;
}

export interface ICraftMakerLinksProps {
  links: ICraftMakerLinkView[];
}
