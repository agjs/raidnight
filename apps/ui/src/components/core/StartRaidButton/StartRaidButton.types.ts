import type { ISession } from "@/lib/session/Session.types";

import type { IButtonProps } from "@/components/ui/Button/index";

export type IStartRaidSession = Pick<ISession, "signedIn" | "isLeader">;

export interface IStartRaidButtonProps {
  variant?: IButtonProps["variant"];
  size?: IButtonProps["size"];
}

export interface IStartRaidButtonView {
  isVisible: boolean;
  isStarting: boolean;
  onOpen: () => void;
  onClose: () => void;
  onStarted: (raidId: string) => void;
}

export interface IStartRaidButtonViewProps {
  view: IStartRaidButtonView;
  variant: IButtonProps["variant"];
  size: IButtonProps["size"];
}
