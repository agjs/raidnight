export interface ILeaveCommunityProps {
  community: string;
  onClose: () => void;
}

export interface ILeaveCommunityView {
  title: string;
  isPending: boolean;
  onLeave: () => void;
  onClose: () => void;
}
