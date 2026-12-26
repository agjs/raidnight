export interface IGameInviteProps {
  value: string;
}

export interface IGameInviteView {
  value: string;
  isLink: boolean;
  copyVariant: "quiet" | "primary";
  onCopy: () => void;
}
