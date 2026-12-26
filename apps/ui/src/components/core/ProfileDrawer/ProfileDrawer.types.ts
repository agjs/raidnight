import type { IProfileBodyContext } from "@/components/core/ProfilePage/ProfilePage.types";

export type IProfileDrawerProps = IProfileBodyContext;

export interface IProfileDrawerTalentView {
  key: string;
  label: string;
  text: string;
}

export interface IProfileDrawerView {
  goesBy: string | null;
  about: string | null;
  showAbout: boolean;
  showMembership: boolean;
  talents: IProfileDrawerTalentView[];
}
