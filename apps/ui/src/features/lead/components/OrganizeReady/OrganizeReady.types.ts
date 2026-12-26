import type {
  IReadyRow,
  IReadyView
} from "@/features/lead/components/Organize/Organize.types";

export interface IOrganizeReadyProps {
  view: IReadyView;
}

export interface IOrganizeReadyRowListProps {
  rows: IReadyRow[];
}
