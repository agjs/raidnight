export interface IPicksLeaderCardProps {
  pickedCount: number;
  playersTotal: number;
  locked: boolean;
  started: boolean;
  onRemind: () => void;
  onLock: () => void;
  onReopen: () => void;
}

export interface IPicksLeaderCardView {
  meterWidth: string;
  missing: number;
  isRemindShown: boolean;
  lockLabel: string;
  lockHint: string;
}
