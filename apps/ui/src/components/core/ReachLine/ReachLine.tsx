/*
 * For a player the bot cannot message: one line under the top bar on every page of their community, with the reason
 * and the one thing that fixes it. It goes away once the bot can reach them.
 */
import { REACH_COPY } from "@/lib/reach/Reach.constants";

import { useReachLine } from "@/components/core/ReachLine/ReachLine.hooks";
import type { IReachLineView } from "@/components/core/ReachLine/ReachLine.types";
import { LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

function ReachAction({ action }: { action: IReachLineView["action"] }) {
  if (action === null) {
    return null;
  }

  if (action.kind === "help") {
    return (
      <LinkButton
        variant='steel'
        size='small'
        href={action.href}
        target='_blank'
        rel='noreferrer'
      >
        <Icon name='open' />
        {action.label}
      </LinkButton>
    );
  }

  return (
    <LinkButton variant='steel' size='small' href={action.href}>
      <Icon name='chat' />
      {action.label}
    </LinkButton>
  );
}

export function ReachLineView({ view }: { view: IReachLineView }) {
  return (
    <aside
      className='-mt-7 mb-7 flex w-full max-w-[1280px] items-center justify-between gap-x-7 gap-y-3 border-b border-rule py-3 max-[801px]:-mt-4 max-[801px]:mb-7 max-[801px]:flex-wrap max-[801px]:pt-0 [&>a]:flex-none'
      aria-label={REACH_COPY.label}
    >
      <p className='m-0 flex items-center gap-2.5 text-[14px] font-bold text-fg max-[801px]:text-[13.5px]'>
        <Icon name='bell' size={15} tone='brass' />
        {view.text}
      </p>
      <ReachAction action={view.action} />
    </aside>
  );
}

/** The line, when the signed-in player has one. `otherwise` is drawn when they do not: one line at a time. */
function ReachLine({ otherwise }: { otherwise: React.ReactNode }) {
  const view = useReachLine();

  if (view === null) {
    return otherwise;
  }

  return <ReachLineView view={view} />;
}

export default ReachLine;
