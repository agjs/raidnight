// The request to join a community: a few words for its admins, sent with one click.
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerHead } from "@/components/ui/Dialog/index";
import { Field, Textarea } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";
import { Sub } from "@/components/ui/Sub/index";

import {
  ASK_TO_JOIN_COPY,
  ASK_TO_JOIN_ICONS,
  ASK_TO_JOIN_MAX_LENGTH,
  ASK_TO_JOIN_ROWS
} from "@/features/communities/components/AskToJoin/AskToJoin.constants";
import { useAskToJoin } from "@/features/communities/components/AskToJoin/AskToJoin.hooks";
import type { IAskToJoinProps } from "@/features/communities/components/AskToJoin/AskToJoin.types";

export function AskToJoin(props: IAskToJoinProps) {
  const view = useAskToJoin(props);

  return (
    <Dialog labelledBy='ask-title' onClose={view.onCancel}>
      <DrawerHead>
        <div>
          <h2 id='ask-title'>{ASK_TO_JOIN_COPY.title}</h2>
          <Sub place='under'>{view.communityName}</Sub>
        </div>
      </DrawerHead>
      <section className='mt-0 mb-6'>
        <Cap as='h3' gap='md'>
          {ASK_TO_JOIN_COPY.fewWords}{" "}
          <span className='ml-2 font-bold tracking-[.08em] text-dim'>
            {ASK_TO_JOIN_COPY.optional}
          </span>
        </Cap>
        <Field>
          <Textarea
            aria-label={ASK_TO_JOIN_COPY.messageLabel}
            rows={ASK_TO_JOIN_ROWS}
            maxLength={ASK_TO_JOIN_MAX_LENGTH}
            placeholder={ASK_TO_JOIN_COPY.placeholder}
            value={view.message}
            onChange={view.onMessageChange}
          />
        </Field>
      </section>
      <div className='mt-0 mb-2 flex items-start gap-2.5 rounded-[10px] bg-card px-3.5 py-3 text-[13.5px] leading-[1.45] text-muted [&_.ico]:mt-0.5 [&_.ico]:size-4 [&_.ico]:flex-none [&_.ico]:text-brass'>
        <Icon name={ASK_TO_JOIN_ICONS.bell} />
        <span>{ASK_TO_JOIN_COPY.holdNote}</span>
      </div>
      {view.errorMessage !== null && (
        <p className='mx-auto mt-0 mb-[18px] max-w-[640px] text-center'>
          {view.errorMessage}
        </p>
      )}
      <div className='sticky bottom-[-28px] mx-[-28px] mt-auto mb-[-28px] flex flex-wrap items-center gap-2 border-t border-hairline bg-panel px-7 pt-4 pb-5'>
        <Button disabled={view.isSending} onClick={view.onSend}>
          <Icon name={ASK_TO_JOIN_ICONS.tick} />
          {ASK_TO_JOIN_COPY.send}
        </Button>
        <Button variant='steel' onClick={view.onCancel}>
          <Icon name={ASK_TO_JOIN_ICONS.close} />
          {ASK_TO_JOIN_COPY.cancel}
        </Button>
      </div>
    </Dialog>
  );
}

export default AskToJoin;
