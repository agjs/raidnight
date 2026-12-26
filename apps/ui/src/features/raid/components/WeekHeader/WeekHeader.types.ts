export interface IWeekHeaderProps {
  title: string;
  countText: string;
  canGoBack: boolean;
  showThisWeek: boolean;
  inRaid: boolean;
  onBack: () => void;
  onForward: () => void;
  onThisWeek: () => void;
  onEdit: () => void;
}

export interface IWeekHeaderLabels {
  previous: string;
  next: string;
}
