import type { IWhenView } from "@/features/lead/components/Organize/Organize.types";

export interface IOrganizeWhenProps {
  view: IWhenView;
}

export interface IOrganizeWhenFooterProps {
  close: () => void;
}
