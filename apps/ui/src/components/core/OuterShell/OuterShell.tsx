// The frame for the list of communities. It keeps the menu of the community the player was last in.
import { Outlet } from "react-router-dom";

import { Hud } from "@/components/core/AppTopBar/AppTopBar";
import { useOuterShellView } from "@/components/core/OuterShell/OuterShell.hooks";

export function OuterShell() {
  const view = useOuterShellView();

  if (!view) {
    return null;
  }

  return (
    <div className='flex min-h-screen flex-col items-center px-8 pt-0 pb-16 max-[800px]:px-4 max-[800px]:pb-12'>
      <Hud home={view.home} inside={false} />
      <main id='screen' className='w-full max-w-[1280px]'>
        <Outlet />
      </main>
    </div>
  );
}

export default OuterShell;
