export interface ICommunityReviewItemView {
  id: string;
  name: string;
  crest: string | undefined;
  startedLine: string;
  discordLabel: string | null;
  discordHref: string;
  aboutText: string;
  disabled: boolean;
  onApprove: () => void;
  onDecline: () => void;
}

export interface ICommunityReviewView {
  count: number;
  items: ICommunityReviewItemView[];
}
