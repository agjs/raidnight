import type { ReactNode } from "react";

import type {
  IKeyedPart,
  IRichPart
} from "@/features/lead/components/Organize/Organize.types";

export interface IOrganizeSectionProps {
  n: number;
  title: string;
  state: IRichPart[];
  how: string | null;
  /** One more line under the step's words, for what a leader must not miss. */
  notice?: ReactNode;
  children?: ReactNode;
}

export type IOrganizeSectionView = Omit<IOrganizeSectionProps, "state"> & {
  parts: IKeyedPart[];
};

export interface IOrganizeRichTextProps {
  parts: IKeyedPart[];
}
