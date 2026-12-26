export interface ISaleLeadActionsProps {
  hasBuyer: boolean;
  soldPending: boolean;
  withdrawPending: boolean;
  onClearBuyer: () => void;
  onMarkSold: () => void;
  onTakeOff: () => void;
}
