// One community's own page: what it is about, how active it is, its recent raids, and asking to join.
import { Link } from "react-router-dom";

import { Lost } from "@/components/core/Lost/index";
import { PlayerList } from "@/components/core/PlayerList/index";
import { Button, LinkButton } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";
import { Mark } from "@/components/ui/Mark/index";
import { Sub } from "@/components/ui/Sub/index";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from "@/components/ui/Table/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";

import { AskToJoin } from "@/features/communities/components/AskToJoin/index";
import {
  COMMUNITY_PAGE_COPY,
  COMMUNITY_PAGE_ICONS,
  COMMUNITY_PAGE_PATHS
} from "@/features/communities/components/CommunityPage/CommunityPage.constants";
import { useCommunityPage } from "@/features/communities/components/CommunityPage/CommunityPage.hooks";
import type {
  ICommunityFoundView,
  IRecentRaidRow
} from "@/features/communities/components/CommunityPage/CommunityPage.types";
import { GameInvite } from "@/features/communities/components/GameInvite/index";

const FACT_LABEL =
  "mb-1.5 text-[11px] font-extrabold tracking-[.12em] text-muted uppercase";

function MissingCommunity() {
  return (
    <Lost
      title={COMMUNITY_PAGE_COPY.missingTitle}
      line={COMMUNITY_PAGE_COPY.missingLine}
    >
      <LinkButton to={COMMUNITY_PAGE_PATHS.communities}>
        <Icon name={COMMUNITY_PAGE_ICONS.users} />
        {COMMUNITY_PAGE_COPY.allCommunities}
      </LinkButton>
    </Lost>
  );
}

function CommunityToolbar({ view }: { view: ICommunityFoundView }) {
  return (
    <Toolbar align='end' gap='lg'>
      <div className='flex flex-col justify-center gap-2 [&_h1]:m-0 [&_h1]:text-[38px] [&_h1]:leading-[1.05] [&_h1]:tracking-[-.045em] [&_h1]:[overflow-wrap:anywhere] max-[800px]:[&_h1]:text-[32px]'>
        <h1>{view.name}</h1>
        <Sub as='div' size='title'>
          {COMMUNITY_PAGE_COPY.raidingSince} {view.sinceText}
        </Sub>
      </div>
      <ToolbarTools>
        {view.discordUrl !== null && (
          <LinkButton
            variant='quiet'
            size='small'
            href={view.discordUrl}
            target='_blank'
            rel='noreferrer'
          >
            <Icon name='chat' />
            {COMMUNITY_PAGE_COPY.discordServer}
          </LinkButton>
        )}
        {view.isAdmin && (
          <LinkButton variant='quiet' size='small' href={view.settingsPath}>
            <Icon name={COMMUNITY_PAGE_ICONS.settings} />
            {COMMUNITY_PAGE_COPY.settings}
          </LinkButton>
        )}
        {view.isMember && (
          <LinkButton size='small' href={view.openPath}>
            <Icon name={COMMUNITY_PAGE_ICONS.open} />
            {COMMUNITY_PAGE_COPY.open}
          </LinkButton>
        )}
        {view.canAsk && (
          <Button size='small' onClick={view.onOpenAsk}>
            <Icon name={COMMUNITY_PAGE_ICONS.plus} />
            {COMMUNITY_PAGE_COPY.askToJoin}
          </Button>
        )}
        {view.hasAsked && <Mark tone='n'>{COMMUNITY_PAGE_COPY.youAsked}</Mark>}
      </ToolbarTools>
    </Toolbar>
  );
}

function AboutText({ view }: { view: ICommunityFoundView }) {
  if (view.aboutText !== null) {
    return (
      <p className='mx-0 mt-0 mb-[26px] max-w-[680px] leading-[1.6] whitespace-pre-line text-fg-soft'>
        {view.aboutText}
      </p>
    );
  }

  if (view.isAdmin) {
    return (
      <p className='text-dim'>
        {COMMUNITY_PAGE_COPY.nothingYet}{" "}
        <a href={view.settingsPath}>
          {COMMUNITY_PAGE_COPY.sayWhat} {view.name}{" "}
          {COMMUNITY_PAGE_COPY.isAbout}
        </a>
        {COMMUNITY_PAGE_COPY.aboutTail}
      </p>
    );
  }

  return <p className='text-dim'>{COMMUNITY_PAGE_COPY.notWrittenAbout}</p>;
}

function RecentRaidsTable({ raids }: { raids: IRecentRaidRow[] }) {
  const rows = raids.map((raid) => (
    <TableRow key={raid.key}>
      <TableCell>{raid.date}</TableCell>
      <TableCell>{raid.name}</TableCell>
      <TableCell num>{raid.players}</TableCell>
    </TableRow>
  ));

  return (
    <div className='overflow-x-auto'>
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>{COMMUNITY_PAGE_COPY.dateHeading}</TableHeaderCell>
            <TableHeaderCell>{COMMUNITY_PAGE_COPY.raidHeading}</TableHeaderCell>
            <TableHeaderCell num>
              {COMMUNITY_PAGE_COPY.playersHeading}
            </TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>{rows}</TableBody>
      </Table>
    </div>
  );
}

function CommunityDetail({ view }: { view: ICommunityFoundView }) {
  return (
    <>
      <p className='mt-0 mb-3.5 [&_.ico]:size-[15px] [&_a]:inline-flex [&_a]:items-center [&_a]:gap-1.5'>
        <Link to={COMMUNITY_PAGE_PATHS.communities}>
          <Icon name={COMMUNITY_PAGE_ICONS.back} />
          {COMMUNITY_PAGE_COPY.allCommunities}
        </Link>
      </p>
      <CommunityToolbar view={view} />
      <div className='grid grid-cols-[minmax(0,1fr)_320px] items-start gap-x-12 gap-y-9 max-[1100px]:grid-cols-1 [&>div]:min-w-0 [&>div:last-child]:rounded-[12px] [&>div:last-child]:bg-panel [&>div:last-child]:px-[18px] [&>div:last-child]:py-4'>
        <div>
          <Cap as='h3' gap='md' lead='section'>
            {COMMUNITY_PAGE_COPY.about}
          </Cap>
          <AboutText view={view} />
          {view.inside && (
            <>
              <Cap as='h3' gap='md' lead='section'>
                {COMMUNITY_PAGE_COPY.players}
              </Cap>
              <PlayerList />
            </>
          )}
          <Cap as='h3' gap='md' lead='section'>
            {COMMUNITY_PAGE_COPY.recentRaids}
          </Cap>
          {view.recentRaids.length === 0 ? (
            <p className='text-dim'>{COMMUNITY_PAGE_COPY.noRaids}</p>
          ) : (
            <RecentRaidsTable raids={view.recentRaids} />
          )}
        </div>
        <div>
          {view.gameInvite !== null && <GameInvite value={view.gameInvite} />}
          <Cap as='h3' gap='md' lead='section'>
            {COMMUNITY_PAGE_COPY.howItIsGoing}
          </Cap>
          <div className='mb-[26px] grid grid-cols-1 gap-3'>
            <div className='[&_p]:mx-0 [&_p]:mt-1.5 [&_p]:mb-0 [&_p]:text-[13.5px] [&_p]:leading-[1.4] [&_p]:text-dim'>
              <div className={FACT_LABEL}>{COMMUNITY_PAGE_COPY.members}</div>
              <div className='text-[38px] leading-none font-semibold tracking-[-0.04em] text-fg'>
                {view.stats.members}
              </div>
            </div>
            <div className='[&_p]:mx-0 [&_p]:mt-1.5 [&_p]:mb-0 [&_p]:text-[13.5px] [&_p]:leading-[1.4] [&_p]:text-dim'>
              <div className={FACT_LABEL}>{COMMUNITY_PAGE_COPY.raidsAWeek}</div>
              <div className='text-[38px] leading-none font-semibold tracking-[-0.04em] text-fg'>
                {view.stats.raidsPerWeek}
              </div>
              <p>{COMMUNITY_PAGE_COPY.raidsAWeekNote}</p>
            </div>
            <div className='[&_p]:mx-0 [&_p]:mt-1.5 [&_p]:mb-0 [&_p]:text-[13.5px] [&_p]:leading-[1.4] [&_p]:text-dim'>
              <div className={FACT_LABEL}>
                {COMMUNITY_PAGE_COPY.raidsPlayed}
              </div>
              <div className='text-[38px] leading-none font-semibold tracking-[-0.04em] text-fg'>
                {view.stats.raidsLastSixWeeks}
              </div>
              <p>{COMMUNITY_PAGE_COPY.raidsPlayedNote}</p>
            </div>
          </div>
        </div>
      </div>
      {view.asking && (
        <AskToJoin
          communityName={view.name}
          communitySlug={view.slug}
          onClose={view.onCloseAsk}
        />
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
    return <MissingCommunity />;
  }

  return <CommunityDetail view={view} />;
}

export default CommunityPage;
