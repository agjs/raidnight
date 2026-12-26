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
  children?: ReactNode;
}

export type IOrganizeSectionView = Omit<IOrganizeSectionProps, "state"> & {
  parts: IKeyedPart[];
};

export interface IOrganizeRichTextProps {
  parts: IKeyedPart[];
}
