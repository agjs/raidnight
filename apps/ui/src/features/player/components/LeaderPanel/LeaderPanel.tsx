/*
 * What a leader sees on a player's profile, under the profile itself: the player's record in this community,
 * their role, how they are picked when a raid is over-full, and (for an admin) removing them.
 */
import { cn } from "@/lib/classnames/cn";

import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row } from "@/components/ui/Row/index";

import {
  LEADER_COPY,
  LEADER_ICONS
} from "@/features/player/components/LeaderPanel/LeaderPanel.constants";
import { useLeaderPanel } from "@/features/player/components/LeaderPanel/LeaderPanel.hooks";
import type {
  ILeaderPanelView,
  ILeaderPickOptionView,
  ILeaderRemoveView,
  ILeaderRoleOptionView,
  ILeaderStatsView
} from "@/features/player/components/LeaderPanel/LeaderPanel.types";
import { removeTitle } from "@/features/player/components/LeaderPanel/LeaderPanel.utils";

const STAT = "block mt-1 text-[22px] font-bold";
const STAT_LABEL =
  "block text-[11.5px] font-bold tracking-[.1em] uppercase text-muted";
const STAT_LOCAL = "not-italic text-[14px] font-medium text-muted";
const STATS = "flex flex-wrap gap-x-12 gap-y-3.5 mb-8";
const SECTION = "mt-11 mb-6 pt-[26px] border-t border-rule";
const HEAD = "flex flex-wrap items-baseline gap-x-3 gap-y-1.5 mb-5";
const HEAD_ICO =
  "[&_.ico]:self-center [&_.ico]:w-[18px] [&_.ico]:h-[18px] [&_.ico]:text-brass";
const COLS =
  "grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-14 gap-y-7 max-[760px]:grid-cols-1";
const OPTS = "grid gap-1";
const OPT_ICO =
  "flex-none inline-flex items-center justify-center w-[34px] h-[34px] rounded-full bg-card-raised text-muted [&_.ico]:w-4 [&_.ico]:h-4";

function LeaderStats({ stats }: { stats: ILeaderStatsView }) {
  return (
    <div className={STATS}>
      <div>
        <small className={STAT_LABEL}>{LEADER_COPY.standing}</small>
        <b className={cn(STAT, "text-fg")}>{stats.standing}</b>
      </div>
      <div>
        <small className={STAT_LABEL}>{LEADER_COPY.attended}</small>
        <b className={cn(STAT, "text-fg")}>
          {stats.attended === null ? (
            LEADER_COPY.noValue
          ) : (
            <>
              {stats.attended}
              <i className={STAT_LOCAL}>
                {LEADER_COPY.ofWord} {stats.of}
              </i>
            </>
          )}
        </b>
      </div>
      <div>
        <small className={STAT_LABEL}>{LEADER_COPY.noShows}</small>
        <b className={cn(STAT, stats.noShowsClass)}>{stats.noShows}</b>
      </div>
      <div>
        <small className={STAT_LABEL}>{LEADER_COPY.benched}</small>
        <b className={cn(STAT, "text-fg")}>{stats.benched}</b>
      </div>
      <div>
        <small className={STAT_LABEL}>{LEADER_COPY.gear}</small>
        <b className={cn(STAT, "text-fg")}>{stats.gearText}</b>
      </div>
    </div>
  );
}

function RoleOption({ option }: { option: ILeaderRoleOptionView }) {
  return (
    <Row variant='radio' on={option.checked} onClick={option.onSelect}>
      <span className={cn(OPT_ICO, option.checked && "bg-brass text-ink")}>
        <Icon name={option.icon} />
      </span>
      <span>
        <b>{option.id}</b>
        <small>{option.hint}</small>
      </span>
    </Row>
  );
}

function PickOption({ option }: { option: ILeaderPickOptionView }) {
  return (
    <Row variant='radio' on={option.checked} onClick={option.onSelect}>
      <span className={cn(OPT_ICO, option.checked && "bg-brass text-ink")}>
        <Icon name={option.icon} />
      </span>
      <span>
        <b>{option.label}</b>
        <small>{option.hint}</small>
      </span>
    </Row>
  );
}

function RemoveDialog({ view }: { view: ILeaderRemoveView }) {
  return (
    <Dialog labelledBy='remove-title' onClose={view.onClose}>
      <h2 id='remove-title'>{removeTitle(view.name)}</h2>
      <p>{LEADER_COPY.removeBody1}</p>
      <p>{LEADER_COPY.removeBody2}</p>
      <DrawerFoot>
        <Button disabled={view.isRemoving} onClick={view.onConfirm}>
          <Icon name={LEADER_ICONS.out} />
          {LEADER_COPY.removeConfirm}
        </Button>
        <Button variant='steel' onClick={view.onClose}>
          <Icon name={LEADER_ICONS.back} />
          {LEADER_COPY.keepIn}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

function LeaderPanelBody({ view }: { view: ILeaderPanelView }) {
  const roleOptions =
    view.roles === null
      ? null
      : view.roles.options.map((option) => (
          <RoleOption key={option.id} option={option} />
        ));
  const pickOptions =
    view.picks === null
      ? null
      : view.picks.map((option) => (
          <PickOption key={option.key} option={option} />
        ));

  return (
    <section className={SECTION} aria-label={LEADER_COPY.regionLabel}>
      <header className={cn(HEAD, HEAD_ICO)}>
        <Icon name={LEADER_ICONS.crown} />
        <h2 className='m-0 text-[22px]'>{LEADER_COPY.heading}</h2>
        <small className='text-[13.5px] text-muted'>
          {LEADER_COPY.onlyLeaders}
        </small>
      </header>
      <LeaderStats stats={view.stats} />
      <div className={COLS}>
        {view.roles !== null && (
          <div>
            <Cap as='h3' gap='md' lead='section'>
              {LEADER_COPY.roleHeading}
            </Cap>
            {view.roles.note !== null ? (
              <p className='text-dim'>{view.roles.note}</p>
            ) : (
              <div
                className={OPTS}
                role='radiogroup'
                aria-label={LEADER_COPY.roleGroupLabel}
              >
                {roleOptions}
              </div>
            )}
          </div>
        )}
        {view.picks !== null && (
          <div>
            <Cap as='h3' gap='md' lead='section'>
              {LEADER_COPY.pickHeading}
            </Cap>
            <div
              className={OPTS}
              role='radiogroup'
              aria-label={LEADER_COPY.pickGroupLabel}
            >
              {pickOptions}
            </div>
          </div>
        )}
      </div>
      {view.canRemove && (
        <p className='m-0 mt-[30px]'>
          <Button variant='danger' onClick={view.onOpenRemove}>
            <Icon name={LEADER_ICONS.out} />
            {LEADER_COPY.removeButton}
          </Button>
        </p>
      )}
      {view.removing !== null && <RemoveDialog view={view.removing} />}
    </section>
  );
}

// What a leader sees on a player's profile: the record in this community, the role, and how the player is picked.
function LeaderPanel({ characterId }: { characterId: string }) {
  const view = useLeaderPanel(characterId);

  if (view === null) {
    return null;
  }

  return <LeaderPanelBody view={view} />;
}

export default LeaderPanel;
