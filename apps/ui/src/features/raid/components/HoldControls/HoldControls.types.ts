export interface IHoldControlsProps {
  held: boolean;
  releasePending: boolean;
  onRelease: () => void;
  onHold: () => void;
  onSell: () => void;
}
