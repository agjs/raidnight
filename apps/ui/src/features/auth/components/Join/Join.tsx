/*
 * An invite link: the first thing a new player sees of Raid Night. It checks its code first, and a link that cannot
 * be used says so and shows no button. A visitor signs in with Discord, which carries the code; someone already
 * signed in joins with one click. Under the heading it says what happens next, so nothing after the button is a
 * surprise.
 */
import { AUTH_COPY } from "@/lib/auth/Auth.constants";

import { Crest } from "@/components/core/Crest/index";
import { PageHero } from "@/components/core/PageHero/index";
import { Button, LinkButton } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { SectionTitle } from "@/components/ui/SectionTitle/index";

import {
  JOIN_COPY,
  JOIN_ICONS
} from "@/features/auth/components/Join/Join.constants";
import {
  useJoinPage,
  useRaidInvitationPage
} from "@/features/auth/components/Join/Join.hooks";
import type {
  IJoinInvalidView,
  IJoinInviteView,
  IJoinStepItemProps,
  IRaidInvitationProps
} from "@/features/auth/components/Join/Join.types";

function InvalidInvite({ view }: { view: IJoinInvalidView }) {
  return (
    <div className='mx-auto mt-0 mb-0 max-w-[1040px]'>
      <PageHero art='communities-camps' wide>
        <Cap gap='sm'>{JOIN_COPY.invitation}</Cap>
        <h1>{view.heading}</h1>
        <p>{JOIN_COPY.askLeader}</p>
        {view.signedIn && (
          <div className='mt-[18px]'>
            <LinkButton variant='steel' href='/communities'>
              <Icon name={JOIN_ICONS.seeAll} />
              {JOIN_COPY.seeAllCommunities}
            </LinkButton>
          </div>
        )}
      </PageHero>
    </div>
  );
}

function JoinStepItem({ icon, title, text }: IJoinStepItemProps) {
  return (
    <li>
      <span className='grid size-[38px] flex-none place-items-center rounded-full bg-tint text-brass [&_.ico]:size-[17px]'>
        <Icon name={icon} />
      </span>
      <span>
        <b>{title}</b>
        <small>{text}</small>
      </span>
    </li>
  );
}

function JoinButton({ view }: { view: IJoinInviteView }) {
  if (!view.signedIn) {
    return (
      <div className='mt-[18px]'>
        <LinkButton href={view.loginUrl}>
          <Icon name={JOIN_ICONS.signIn} />
          {JOIN_COPY.signInWithDiscord}
        </LinkButton>
        {view.joinsServer && (
          <p className='mt-2.5 mb-0 text-[13.5px] text-dim'>
            {AUTH_COPY.joinsServer}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className='mt-[18px]'>
      <Button disabled={view.isJoining} onClick={view.onJoin}>
        <Icon name={JOIN_ICONS.join} />
        {JOIN_COPY.join} {view.name}
      </Button>
    </div>
  );
}

function ValidInvite({ view }: { view: IJoinInviteView }) {
  const stepItems = view.steps.map((step) => (
    <JoinStepItem
      key={step.title}
      icon={step.icon}
      title={step.title}
      text={step.text}
    />
  ));

  return (
    <div className='mx-auto mt-0 mb-0 max-w-[1040px]'>
      <PageHero art='communities-camps' wide>
        <Cap gap='sm'>{view.cap}</Cap>
        <h1 className='flex items-center gap-3.5'>
          <Crest crest={view.crest} size={52} />
          {JOIN_COPY.join} {view.name}
        </h1>
        <p>{view.memberLine}</p>
        <JoinButton view={view} />
      </PageHero>
      {view.aboutText !== null && (
        <p className='mx-0 mt-0 mb-[30px] max-w-[68ch] text-[15.5px] leading-[1.6] whitespace-pre-line text-fg-soft'>
          {view.aboutText}
        </p>
      )}
      <SectionTitle>{JOIN_COPY.whatHappensNext}</SectionTitle>
      <ol className='mx-0 mt-3 mb-0 max-w-[640px] list-none p-0 [counter-reset:step] [&_b]:block [&_b]:text-[15.5px] [&_b]:text-fg [&_small]:mt-0.5 [&_small]:block [&_small]:text-[13.5px] [&_small]:text-muted [&>li]:flex [&>li]:items-center [&>li]:gap-3.5 [&>li]:border-t [&>li]:border-hairline [&>li]:py-[13px] [&>li:first-child]:border-t-0'>
        {stepItems}
      </ol>
    </div>
  );
}

function Join() {
  const view = useJoinPage();

  if (view === null) {
    return null;
  }

  if (view.kind === "invalid") {
    return <InvalidInvite view={view} />;
  }

  return <ValidInvite view={view} />;
}

/** A raid's own link, opened by someone who is not in its community: the invitation, with the raid behind it. */
export function RaidInvitation(props: IRaidInvitationProps) {
  const view = useRaidInvitationPage(props);

  if (view === null) {
    return null;
  }

  return <ValidInvite view={view} />;
}

export default Join;
