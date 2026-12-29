/**
 * What stands in for a page, or a part of one, whose data is still on its way. Put once where content will appear:
 * it shows an outline only while it is the one thing there (the page returned nothing yet) and the app has been
 * waiting for data for a moment. Something that is rightly empty once loaded shows no outline, because by then
 * nothing is on its way. Pages do not pass it anything and do not know it is there.
 */
import { Outlet } from "react-router-dom";

import { SHELL_CLASS } from "@/components/core/AppShell/AppShell.constants";
import { LOADING_CLASS } from "@/components/core/Loading/Loading.constants";
import { useLoadingShown } from "@/components/core/Loading/Loading.hooks";
import type {
  ILoadingProps,
  IScreenProps
} from "@/components/core/Loading/Loading.types";
import { Skeleton } from "@/components/ui/Skeleton/index";

export function Loading({ variant = "rows" }: ILoadingProps) {
  const isShown = useLoadingShown();

  if (!isShown) {
    return null;
  }

  if (variant === "screen") {
    return (
      <div className={LOADING_CLASS}>
        <div className={SHELL_CLASS.ui}>
          <div className={SHELL_CLASS.hud} />
          <div className={SHELL_CLASS.screen}>
            <Skeleton variant='page' />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={LOADING_CLASS}>
      <Skeleton variant={variant} />
    </div>
  );
}

/**
 * The page's place in every frame: the page the address names, or its outline while that page has nothing to show.
 * A frame drawn outside the route table (a raid link's invitation) passes its page as children.
 */
export function Screen({ children }: IScreenProps) {
  return (
    <main id='screen' className={SHELL_CLASS.screen}>
      {children ?? <Outlet />}
      <Loading variant='page' />
    </main>
  );
}

export default Loading;
