import type { ISession } from "@/lib/session/Session.types";

import type {
  IHomeCommunity,
  IMeLinkProps
} from "@/components/core/AppShell/AppShell.types";

export interface IYouMenuView {
  home: IHomeCommunity;
  me: IMeLinkProps;
  communities: ISession["communities"];
}
