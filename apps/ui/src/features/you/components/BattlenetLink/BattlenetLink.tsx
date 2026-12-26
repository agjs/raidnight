/**
 * One of the characters' own actions: it sits in their toolbar, beside "Add a character".
 */
import { BattlenetMark } from "@/components/core/BattlenetMark/index";
import { Button } from "@/components/ui/Button/index";

import { useBattlenetLink } from "@/features/you/components/BattlenetLink/BattlenetLink.hooks";
import type { IBattlenetLinkProps } from "@/features/you/components/BattlenetLink/BattlenetLink.types";

export function BattlenetLink(props: IBattlenetLinkProps) {
  const view = useBattlenetLink(props);

  return (
    <Button
      variant='bnet'
      size='small'
      onClick={view.onStart}
      title={view.title}
    >
      <BattlenetMark />
      {view.label}
    </Button>
  );
}

export default BattlenetLink;
