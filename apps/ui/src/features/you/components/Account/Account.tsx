/**
 * One list: what each thing is and how it stands on the left, the one thing you can do about it on the right.
 */
import { ADDON_URL } from "@/lib/addon/Addon.constants";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { RaidTimesDialog } from "@/components/core/RaidTimesDialog/index";
import { Verified } from "@/components/core/Verified/index";
import { Button, LinkButton } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/you/components/Account/Account.constants";
import { useAccount } from "@/features/you/components/Account/Account.hooks";
import type {
  IAccountProps,
  IAccountToggleView,
  IAccountView
} from "@/features/you/components/Account/Account.types";
import { BattlenetLink } from "@/features/you/components/BattlenetLink/index";
import { LeaveCommunity } from "@/features/you/components/LeaveCommunity/index";

const ROW =
  "flex items-center gap-3.5 py-3.5 px-0 border-b border-hairline max-[640px]:flex-wrap [&>button]:flex-none [&>a]:flex-none";
// on a phone the words keep most of the row, so the button goes under them
const ROW_GROW = "min-w-0 flex-1 max-[640px]:min-w-[70%]";
const ROW_B = "block text-[15.5px] font-bold text-fg";
const ROW_SMALL = "block mt-0.5 text-[13.5px] leading-[1.45] text-muted";

function AccountToggle({
  row,
  icon
}: {
  row: IAccountToggleView;
  icon: "star" | "bell";
}) {
  return (
    <div className={ROW}>
      <span className={ROW_GROW}>
        <b className={ROW_B}>{row.title}</b>
        <small className={ROW_SMALL}>{row.text}</small>
      </span>
      <Button
        variant='steel'
        size='small'
        disabled={row.disabled}
        onClick={row.onToggle}
      >
        <Icon name={icon} />
        {row.label}
      </Button>
    </div>
  );
}

export function AccountView({ view }: { view: IAccountView }) {
  const charactersItems = view.characters.map((ch) => (
    <div className={ROW} key={ch.key}>
      <ClassIcon cls={ch.cls} size={30} />
      <span className={ROW_GROW}>
        <b className={ROW_B} style={ch.nameStyle}>
          {ch.firstName} {ch.surname}
          {ch.isVerified && <Verified />}
        </b>
        <small className={ROW_SMALL}>{ch.detail}</small>
      </span>
      {ch.play !== null && (
        <Button
          variant='steel'
          size='small'
          disabled={ch.play.disabled}
          onClick={ch.play.onPlay}
        >
          {ch.play.label}
        </Button>
      )}
    </div>
  ));

  return (
    <>
      <div className='max-w-[760px]'>
        <Cap as='h3' gap='xs' lead='none'>
          {COPY.characters}
        </Cap>
        {charactersItems}
        <div className={ROW}>
          <span className={ROW_GROW}>
            <b className={ROW_B}>{COPY.anotherCharacter}</b>
            <small className={ROW_SMALL}>{COPY.anotherHint}</small>
          </span>
          <LinkButton variant='steel' size='small' to='/me/new-character'>
            <Icon name='plus' />
            {COPY.addCharacter}
          </LinkButton>
        </div>
        {view.sharing !== null && (
          <AccountToggle row={view.sharing} icon='star' />
        )}

        <Cap as='h3' gap='xs' lead='always'>
          {COPY.battlenetHeading}
        </Cap>
        <div className={ROW}>
          <span className={ROW_GROW}>
            <b className={ROW_B}>{view.battlenetTitle}</b>
            <small className={ROW_SMALL}>{view.battlenetText}</small>
          </span>
          <BattlenetLink
            allVerified={view.allVerified}
            any={view.anyVerified}
          />
        </div>

        <Cap as='h3' gap='xs' lead='always'>
          {COPY.raidingHeading}
        </Cap>
        <div className={ROW}>
          <span className={ROW_GROW}>
            <b className={ROW_B}>{COPY.usualTimes}</b>
            <small className={ROW_SMALL}>{view.usualTimesText}</small>
          </span>
          <Button
            variant='steel'
            size='small'
            disabled={view.times === null}
            onClick={view.times?.onOpen}
          >
            <Icon name='times' />
            {COPY.changeTimes}
          </Button>
        </div>
        {view.messages !== null && (
          <AccountToggle row={view.messages} icon='bell' />
        )}
        <div className={ROW}>
          <span className={ROW_GROW}>
            <b className={ROW_B}>{COPY.howTitle}</b>
            <small className={ROW_SMALL}>{COPY.howHint}</small>
          </span>
          <LinkButton variant='steel' size='small' href={COPY.howPath}>
            <Icon name='open' />
            {COPY.howRead}
          </LinkButton>
        </div>
        <div className={ROW}>
          <span className={ROW_GROW}>
            <b className={ROW_B}>{COPY.addonTitle}</b>
            <small className={ROW_SMALL}>{COPY.addonHint}</small>
          </span>
          <LinkButton
            variant='steel'
            size='small'
            href={ADDON_URL}
            target='_blank'
            rel='noreferrer'
          >
            <Icon name='open' />
            {COPY.addonGet}
          </LinkButton>
        </div>

        <Cap as='h3' gap='xs' lead='always'>
          {COPY.accountHeading}
        </Cap>
        <div className={ROW}>
          <span className={ROW_GROW}>
            <b className={ROW_B}>{view.community}</b>
            <small className={ROW_SMALL}>{COPY.leavingHint}</small>
          </span>
          <Button variant='danger' size='small' onClick={view.onLeave}>
            <Icon name='out' />
            {COPY.leavePrefix} {view.community}
          </Button>
        </div>
        <div className={ROW}>
          <span className={ROW_GROW}>
            <b className={ROW_B}>{COPY.signedIn}</b>
            <small className={ROW_SMALL}>{COPY.noPassword}</small>
          </span>
          <Button variant='steel' size='small' onClick={view.onSignOut}>
            <Icon name='signout' />
            {COPY.signOut}
          </Button>
        </div>
      </div>
      {view.times?.isOpen === true && (
        <RaidTimesDialog
          usual={view.times.usual}
          onClose={view.times.onClose}
        />
      )}
      {view.isLeaving && (
        <LeaveCommunity
          community={view.community}
          onClose={view.onCloseLeave}
        />
      )}
    </>
  );
}

export function Account(props: IAccountProps) {
  const view = useAccount(props);

  return <AccountView view={view} />;
}

export default Account;
