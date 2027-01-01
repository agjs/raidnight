/* Every address the app answers, inside a community and outside one. */
import { Navigate, Outlet, type RouteObject } from "react-router-dom";

import { Shell } from "@/components/core/AppShell/AppShell";
import { BareShell } from "@/components/core/BareShell/BareShell";
import { OuterShell } from "@/components/core/OuterShell/OuterShell";
import { YouMenu } from "@/components/core/YouMenu/index";

import { Join } from "@/features/auth/components/Join/index";
import { SignIn } from "@/features/auth/components/SignIn/index";
import { Communities } from "@/features/communities/components/Communities/index";
import { CommunityPage } from "@/features/communities/components/CommunityPage/index";
import { Recruiting } from "@/features/communities/components/Recruiting/index";
import { HOW_PATH } from "@/features/how-it-works/components/HowItWorks/HowItWorks.constants";
import { HowItWorks } from "@/features/how-it-works/components/HowItWorks/index";
import { CancelledRaids } from "@/features/lead/components/CancelledRaids/index";
import { LeadPage } from "@/features/lead/components/LeadPage/index";
import { Organize } from "@/features/lead/components/Organize/index";
import { RunRaid } from "@/features/lead/components/RunRaid/index";
import { SettingsPage } from "@/features/lead/components/SettingsPage/index";
import { PlayerPage } from "@/features/player/components/PlayerPage/index";
import { RaidPage } from "@/features/raid/components/RaidPage/index";
import { RaidsList } from "@/features/raid/components/RaidsList/index";
import { Setup } from "@/features/setup/components/Setup/index";
import { YourPage } from "@/features/you/components/YourPage/index";

import { RouteErrorBoundary } from "@/app/RouteErrorBoundary";
import { CommunityGuard } from "@/app/router/CommunityGuard";
import { InsideWhenPossible } from "@/app/router/InsideWhenPossible";
import { OldLink } from "@/app/router/OldLink";
import { OpenShell } from "@/app/router/OpenShell";
import { OuterGuard } from "@/app/router/OuterGuard";
import { RaidLink } from "@/app/router/RaidLink";
import { Start } from "@/app/router/Start";
import { OLD_LINK_PATHS } from "@/app/router/routes.constants";

// A stable function: the raid page calls it with what closes the drawer.
function renderRunRaid(close: () => void) {
  return <RunRaid onClose={close} />;
}

/** The pages inside one community: its own addresses, and the list of communities as one of its pages. */
function communityRoutes(slug: string): RouteObject[] {
  return [
    {
      element: <CommunityGuard slug={slug} />,
      children: [
        {
          element: <BareShell />,
          children: [
            { path: "/welcome", element: <Setup /> },
            // setup on the way to a raid: a raid link opened before the player had a character
            { path: "/welcome/raid/:raidId", element: <Setup /> }
          ]
        },
        {
          element: <Shell />,
          children: [
            { path: "/calendar", element: <Navigate to='/raid' replace /> },
            { path: "/raid", element: <RaidsList foot={<CancelledRaids />} /> },
            {
              path: "/raid/:raidId",
              element: <RaidPage runDrawer={renderRunRaid} />
            },
            {
              path: "/raid/:raidId/:tab",
              element: <RaidPage runDrawer={renderRunRaid} />
            },
            { path: "/you", element: <YouMenu /> },
            { path: "/me/:part?", element: <YourPage /> },
            { path: "/player/:who", element: <PlayerPage /> },
            { path: "/lead/:section?", element: <LeadPage /> },
            { path: "/settings", element: <SettingsPage /> },
            { path: "/organize", element: <Organize /> },
            // the list of communities is also a page of the community you are in, so opening it reloads nothing
            { path: "/communities", element: <Communities /> },
            { path: "/communities/:slug", element: <CommunityPage /> },
            { path: "/looking-for", element: <Recruiting /> }
          ]
        },
        { path: "*", element: <Navigate to='/calendar' replace /> }
      ]
    }
  ];
}

/** The pages outside any community: the start page, sign-in, invite links, how it works and the list of communities. */
function outerRoutes(): RouteObject[] {
  return [
    {
      element: <OuterGuard />,
      children: [
        {
          element: <BareShell />,
          children: [
            { path: "/", element: <Start /> },
            { path: "/signin", element: <SignIn /> },
            { path: "/join/:code", element: <Join /> }
          ]
        },
        {
          // open to everyone, and never moved into a community: the link is the same for every reader
          element: <OpenShell />,
          children: [{ path: HOW_PATH, element: <HowItWorks /> }]
        },
        {
          element: <InsideWhenPossible />,
          children: [
            {
              element: <OuterShell />,
              children: [{ path: "/communities", element: <Communities /> }]
            },
            {
              // the link people send to someone who might join: a visitor reads it before signing in
              element: <OpenShell />,
              children: [
                { path: "/communities/:slug", element: <CommunityPage /> }
              ]
            }
          ]
        },
        { path: "/raid/:raidId", element: <RaidLink /> },
        { path: "/raid/:raidId/:tab", element: <RaidLink /> },
        ...OLD_LINK_PATHS.map((path) => ({ path, element: <OldLink /> }))
      ]
    },
    { path: "*", element: <Navigate to='/' replace /> }
  ];
}

/** The route table for where the visitor is: a community when the address names one, else outside. */
export function appRoutes(slug: string | null): RouteObject[] {
  const inCommunity = slug !== null && slug !== "";

  return [
    {
      element: (
        <RouteErrorBoundary>
          <Outlet />
        </RouteErrorBoundary>
      ),
      children: inCommunity ? communityRoutes(slug) : outerRoutes()
    }
  ];
}
