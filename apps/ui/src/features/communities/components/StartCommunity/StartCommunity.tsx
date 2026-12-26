// Starting a community: a name is all it takes, and it starts private until its admin invites players.
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerHead } from "@/components/ui/Dialog/index";
import { Field, Input } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";
import { Sub } from "@/components/ui/Sub/index";

import {
  START_COMMUNITY_COPY,
  START_COMMUNITY_ICONS,
  START_COMMUNITY_MAX_LENGTH
} from "@/features/communities/components/StartCommunity/StartCommunity.constants";
import { useStartCommunity } from "@/features/communities/components/StartCommunity/StartCommunity.hooks";
import type { IStartCommunityProps } from "@/features/communities/components/StartCommunity/StartCommunity.types";

export function StartCommunity(props: IStartCommunityProps) {
  const view = useStartCommunity(props);

  return (
    <Dialog labelledBy='start-community-title' onClose={view.onCancel}>
      <DrawerHead>
        <div>
          <h2 id='start-community-title'>{START_COMMUNITY_COPY.title}</h2>
          <Sub place='under'>{START_COMMUNITY_COPY.adminNote}</Sub>
        </div>
      </DrawerHead>
      <section className='mt-0 mb-6'>
        <Cap as='h3' gap='md'>
          {START_COMMUNITY_COPY.nameHeading}
        </Cap>
        <Field>
          <Input
            aria-label={START_COMMUNITY_COPY.nameLabel}
            maxLength={START_COMMUNITY_MAX_LENGTH}
            placeholder={START_COMMUNITY_COPY.placeholder}
            value={view.name}
            onChange={view.onNameChange}
          />
        </Field>
        <p className='mt-2 mb-0 text-[13px] text-fg-soft [&_b]:text-fg'>
          {view.addressReady ? (
            <>
              {START_COMMUNITY_COPY.itsAddress}{" "}
              <b>
                {START_COMMUNITY_COPY.addressBase}
                {view.addressSlug}
              </b>
            </>
          ) : (
            START_COMMUNITY_COPY.addressHint
          )}
        </p>
      </section>
      <div className='mt-0 mb-2 flex items-start gap-2.5 rounded-[10px] bg-card px-3.5 py-3 text-[13.5px] leading-[1.45] text-muted [&_.ico]:mt-0.5 [&_.ico]:size-4 [&_.ico]:flex-none [&_.ico]:text-brass'>
        <Icon name={START_COMMUNITY_ICONS.bell} />
        <span>{START_COMMUNITY_COPY.startNote}</span>
      </div>
      {view.errorMessage !== null && (
        <p className='mx-auto mt-0 mb-[18px] max-w-[640px] text-center'>
          {view.errorMessage}
        </p>
      )}
      <div className='sticky bottom-[-28px] mx-[-28px] mt-auto mb-[-28px] flex flex-wrap items-center gap-2 border-t border-hairline bg-panel px-7 pt-4 pb-5'>
        <Button disabled={!view.canSubmit} onClick={view.onSubmit}>
          <Icon name={START_COMMUNITY_ICONS.tick} />
          {START_COMMUNITY_COPY.start} {view.startName}
        </Button>
        <Button variant='steel' onClick={view.onCancel}>
          <Icon name={START_COMMUNITY_ICONS.close} />
          {START_COMMUNITY_COPY.cancel}
        </Button>
      </div>
    </Dialog>
  );
}

export default StartCommunity;
