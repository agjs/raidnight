export interface ICraftItemIconProps {
  icon: string | null;
  craft?: string | null;
  size: number;
  stand?: string;
}

export interface ICraftItemIconView {
  icon: string | null;
  size: number;
  fallbackName: string | null;
  emptyStyle: { width: number; height: number };
}

export interface ICraftItemIconViewProps {
  view: ICraftItemIconView;
}
