/*
 * One community's own page, and the link its people send to someone who might join: who it looks for, what it is
 * about, its raids and who plays there. Open to everyone when the community is public; applying needs a sign-in.
 */
import { Link } from "react-router-dom";

import { Crest } from "@/components/core/Crest/index";
import { Lost } from "@/components/core/Lost/index";
import { PageHero } from "@/components/core/PageHero/index";
import { PlayerList } from "@/components/core/PlayerList/index";
import { RichTextView } from "@/components/core/RichTextView/index";
import { Button, LinkButton } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import { Apply } from "@/features/communities/components/Apply/index";
import {
  COMMUNITY_PAGE_ART,
  COMMUNITY_PAGE_COPY,
  COMMUNITY_PAGE_CREST_SIZE
} from "@/features/communities/components/CommunityPage/CommunityPage.constants";
import { useCommunityPage } from "@/features/communities/components/CommunityPage/CommunityPage.hooks";
import type {
  ICommunityAction,
  ICommunityFoundView,
  ICommunityMissingView
} from "@/features/communities/components/CommunityPage/CommunityPage.types";
import { CommunityRaids } from "@/features/communities/components/CommunityRaids/index";
import { CommunityRoster } from "@/features/communities/components/CommunityRoster/index";
import { CommunityWanted } from "@/features/communities/components/CommunityWanted/index";
import { GameInvite } from "@/features/communities/components/GameInvite/index";

function MissingCommunity({ view }: { view: ICommunityMissingView }) {
  return (
    <Lost
      title={COMMUNITY_PAGE_COPY.missingTitle}
      line={COMMUNITY_PAGE_COPY.missingLine}
    >
      <LinkButton to={view.back.to}>{view.back.label}</LinkButton>
    </Lost>
  );
}

function MainAction({ action }: { action: ICommunityAction }) {
  if (action.kind === "open") {
    return (
      <LinkButton size='large' href={action.href}>
        {COMMUNITY_PAGE_COPY.open}
      </LinkButton>
    );
  }

  if (action.kind === "signIn") {
    return (
      <LinkButton size='large' to={action.to}>
        {COMMUNITY_PAGE_COPY.apply}
      </LinkButton>
    );
  }

  if (action.kind === "apply") {
    return (
      <Button size='large' onClick={action.onApply}>
        {COMMUNITY_PAGE_COPY.apply}
      </Button>
    );
  }

  return null;
}

function LeaderLinks({ view }: { view: ICommunityFoundView }) {
  if (view.lookingForPath === null && view.settingsPath === null) {
    return null;
  }

  return (
    <div className='mb-7 -ml-[11px]'>
      <Cluster>
        {view.lookingForPath !== null && (
          <LinkButton variant='quiet' size='small' href={view.lookingForPath}>
            <Icon name='search' />
            {COMMUNITY_PAGE_COPY.lookingFor}
          </LinkButton>
        )}
        {view.settingsPath !== null && (
          <LinkButton variant='quiet' size='small' href={view.settingsPath}>
            <Icon name='settings' />
            {COMMUNITY_PAGE_COPY.settings}
          </LinkButton>
        )}
      </Cluster>
    </div>
  );
}

function CommunityHero({ view }: { view: ICommunityFoundView }) {
  return (
    <PageHero art={COMMUNITY_PAGE_ART} wide broad>
      <div className='flex items-center gap-5 pt-6 max-[720px]:gap-3.5'>
        <Crest crest={view.community.crest} size={COMMUNITY_PAGE_CREST_SIZE} />
        <div className='min-w-0'>
          <h1 className='[overflow-wrap:anywhere]'>{view.community.name}</h1>
          <p>{view.factsLine}</p>
        </div>
      </div>
      <div className='mt-7 flex flex-wrap gap-3'>
        <MainAction action={view.action} />
        {view.discordUrl !== null && (
          <LinkButton
            variant='steel'
            size='large'
            href={view.discordUrl}
            target='_blank'
            rel='noopener noreferrer nofollow'
          >
            {COMMUNITY_PAGE_COPY.discordServer}
          </LinkButton>
        )}
        {view.onCopyLink !== null && (
          <Button variant='steel' size='large' onClick={view.onCopyLink}>
            <Icon name='copy' />
            {COMMUNITY_PAGE_COPY.copyLink}
          </Button>
        )}
      </div>
      {view.action.kind === "asked" && <p>{COMMUNITY_PAGE_COPY.youAsked}</p>}
      {view.contact !== null && (
        <p>
          {COMMUNITY_PAGE_COPY.whisperBefore}{" "}
          <b style={{ color: view.contact.colour }}>{view.contact.name}</b>{" "}
          {COMMUNITY_PAGE_COPY.whisperAfter}
        </p>
      )}
    </PageHero>
  );
}

function AboutText({ view }: { view: ICommunityFoundView }) {
  if (view.aboutDoc !== null) {
    return <RichTextView doc={view.aboutDoc} />;
  }

  if (view.settingsPath !== null) {
    return (
      <p className='m-0 text-dim'>
        {COMMUNITY_PAGE_COPY.nothingYet}{" "}
        <a href={view.settingsPath}>
          {COMMUNITY_PAGE_COPY.sayWhat} {view.community.name}{" "}
          {COMMUNITY_PAGE_COPY.isAbout}
        </a>
        {COMMUNITY_PAGE_COPY.aboutTail}
      </p>
    );
  }

  return <p className='m-0 text-dim'>{COMMUNITY_PAGE_COPY.notWrittenAbout}</p>;
}

function CommunityDetail({ view }: { view: ICommunityFoundView }) {
  return (
    <>
      {view.back !== null && (
        <p className='mt-0 mb-3.5 [&_.ico]:size-[15px] [&_a]:inline-flex [&_a]:items-center [&_a]:gap-1.5'>
          <Link to={view.back.to}>
            <Icon name='back' />
            {view.back.label}
          </Link>
        </p>
      )}
      <CommunityHero view={view} />
      <LeaderLinks view={view} />
      <CommunityWanted recruiting={view.community.recruiting} />
      {view.gameInvite !== null && <GameInvite value={view.gameInvite} />}
      <section className='mb-11'>
        <Cap as='h2' gap='md'>
          {COMMUNITY_PAGE_COPY.about}
        </Cap>
        <AboutText view={view} />
      </section>
      <CommunityRaids
        upcoming={view.community.upcomingRaids}
        recent={view.community.recentRaids}
      >
        <CommunityRoster roster={view.community.roster} />
      </CommunityRaids>
      {view.showPlayers && (
        <section className='mb-11'>
          <Cap as='h2' gap='md'>
            {COMMUNITY_PAGE_COPY.players}
          </Cap>
          <PlayerList />
        </section>
      )}
      {view.applying && (
        <Apply community={view.community} onClose={view.onCloseApply} />
      )}
    </>
  );
}

function CommunityPage() {
  const view = useCommunityPage();

  if (view === null) {
    return null;
  }

  if (view.kind === "missing") {
    return <MissingCommunity view={view} />;
  }

  return <CommunityDetail view={view} />;
}

export default CommunityPage;
