/*
 * The top bar: Raid Night's own logo, every page in one row, a leader's tools, then the community's crest (which
 * opens the player's communities) and the player's own page. The same bar in and out of a community, so the menu
 * never changes under the player. Inside a community its links are router links; outside they are page loads.
 */
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";

import {
  SECTIONS,
  SHELL_CLASS,
  SHELL_COPY,
  SHELL_ICONS,
  SHELL_PATHS
} from "@/components/core/AppShell/AppShell.constants";
import type {
  IHomeCommunity,
  IHudProps,
  IMeLinkProps
} from "@/components/core/AppShell/AppShell.types";
import {
  leadToolsHome,
  meLinkOf,
  outerLogoHref,
  tabClassName,
  tabHref
} from "@/components/core/AppShell/AppShell.utils";
import {
  useHudAccount,
  useOpenTabInView
} from "@/components/core/AppTopBar/AppTopBar.hooks";
import type {
  IHudTabProps,
  ILeadTabsProps
} from "@/components/core/AppTopBar/AppTopBar.types";
import { RaidNightWords } from "@/components/core/RaidNightWords/RaidNightWords";
import { Icon } from "@/components/ui/Icon/index";

import {
  CommunityMenu,
  CommunityRows
} from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher";
import { AccountMenu } from "@/features/you/components/AccountMenu/index";

export function HudTab({ to, label, icon, inside, href }: IHudTabProps) {
  if (inside) {
    return (
      <NavLink to={to} className={tabClassName}>
        <Icon name={icon} />
        {label}
      </NavLink>
    );
  }

  return (
    <a className={SHELL_CLASS.tab} href={href}>
      <Icon name={icon} />
      {label}
    </a>
  );
}

function HudLogo({
  home,
  inside
}: {
  home: IHomeCommunity | null;
  inside: boolean;
}) {
  if (inside) {
    return (
      <NavLink
        className={SHELL_CLASS.logo}
        to={SHELL_PATHS.calendar}
        aria-label={SHELL_COPY.wordmark}
      >
        <RaidNightWords />
      </NavLink>
    );
  }

  return (
    <a
      className={SHELL_CLASS.logo}
      href={outerLogoHref(home)}
      aria-label={SHELL_COPY.wordmark}
    >
      <RaidNightWords />
    </a>
  );
}

function LeadTabs({ home, inside }: ILeadTabsProps) {
  return (
    <nav className={SHELL_CLASS.leadTabs} aria-label={SHELL_COPY.leadTools}>
      {home.leads && (
        <HudTab
          to={SHELL_PATHS.organize}
          label='Organize'
          icon={SHELL_ICONS.organize}
          inside={inside}
          href={tabHref(home, SHELL_PATHS.organize)}
        />
      )}
      {home.admin && (
        <HudTab
          to={SHELL_PATHS.settings}
          label='Settings'
          icon={SHELL_ICONS.settings}
          inside={inside}
          href={tabHref(home, SHELL_PATHS.settings)}
        />
      )}
    </nav>
  );
}

function MeLink({
  link,
  communities
}: {
  link: IMeLinkProps;
  communities: ((close: () => void) => ReactNode) | undefined;
}) {
  const body = (
    <span>
      <b className={SHELL_CLASS.meName} style={{ color: link.colour }}>
        {link.firstName}
      </b>
      <small className={SHELL_CLASS.meRole}>
        {link.cls}
        {SHELL_COPY.dot}
        {link.roleText}
      </small>
    </span>
  );

  // inside a community the name opens the player's menu; outside one it is a plain link to their page
  if (link.inside) {
    return (
      <AccountMenu
        firstName={link.firstName}
        cls={link.cls}
        roleText={link.roleText}
        colour={link.colour}
        communities={communities}
      />
    );
  }

  return (
    <a
      href={link.href}
      className={cn(SHELL_CLASS.tab, SHELL_CLASS.meTab)}
      aria-label={SHELL_COPY.yourPage}
    >
      {body}
    </a>
  );
}

export function Hud({ home, inside }: IHudProps) {
  const { session, character } = useHudAccount();
  const pagesRef = useOpenTabInView();
  const sectionTabs = (home === null ? [] : SECTIONS).map((section) => (
    <HudTab
      key={section.to}
      to={section.to}
      label={section.label}
      icon={section.icon}
      inside={inside}
      href={tabHref(home, section.to)}
    />
  ));
  const leadHome = leadToolsHome(home);
  const meLink = meLinkOf(home, inside, character);
  const communities = session?.communities ?? [];
  const showsCommunityMenu = home !== null && (!inside || meLink === null);
  const communityRows =
    home === null
      ? undefined
      : (close: () => void) => (
          <CommunityRows
            current={home}
            communities={communities}
            inside={inside}
            onClose={close}
          />
        );

  return (
    <header className={SHELL_CLASS.hud}>
      <HudLogo home={home} inside={inside} />
      <div className={SHELL_CLASS.pages} ref={pagesRef}>
        <nav className={SHELL_CLASS.tabs} aria-label={SHELL_COPY.sections}>
          {sectionTabs}
          {/* with no community yet the list of communities is the only place to go */}
          {home === null && (
            <NavLink to={SHELL_PATHS.communities} className={tabClassName}>
              <Icon name={SHELL_ICONS.communities} />
              {SHELL_COPY.communities}
            </NavLink>
          )}
        </nav>
        {/* a leader's own tool, set apart from the pages everyone has */}
        {leadHome !== null && <LeadTabs home={leadHome} inside={inside} />}
      </div>
      {/* outside a community the crest switches community; inside one that is in the menu on the player's name */}
      {showsCommunityMenu && (
        <CommunityMenu
          current={home}
          communities={communities}
          inside={inside}
        />
      )}
      {meLink !== null && (
        <div className={SHELL_CLASS.me}>
          <MeLink link={meLink} communities={communityRows} />
        </div>
      )}
    </header>
  );
}

export default Hud;
