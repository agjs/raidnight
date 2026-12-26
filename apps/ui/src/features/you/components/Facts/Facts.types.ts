import type { IMyPage } from "@/features/you/You.types";

export interface IFactsProps {
  page: IMyPage;
}

export interface IFactView {
  label: string;
  value: string;
  text: string;
}
