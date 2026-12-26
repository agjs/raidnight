export type LeadSectionId = "players" | "crafting" | "rules";

export interface ILeadSectionHeading {
  title: string;
  line: string;
  art: string;
}

/** The page as the view draws it, already resolved by the hook. */
export interface ILeadPageView {
  isLoaded: boolean;
  redirectTo: string | null;
  communityName: string;
  section: LeadSectionId;
  heading: ILeadSectionHeading;
  headingLine: string;
}

export interface ILeadPageViewProps {
  view: ILeadPageView;
}
