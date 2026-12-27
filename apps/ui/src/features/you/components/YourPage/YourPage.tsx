/**
 * Your page, in three parts: your profile exactly as the others see it, your raids (next, past, and why you were in or
 * out), and your account. One "Edit profile" opens one form; there is no wizard and no drawer.
 */
import { Navigate } from "react-router-dom";

import { ArmoryLink } from "@/components/core/ArmoryLink/index";
import { Loading } from "@/components/core/Loading/index";
import { ProfileBody } from "@/components/core/ProfileBody/index";
import { ProfileHead } from "@/components/core/ProfileHead/index";
import { LinkButton } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { TabLink, Tabs } from "@/components/ui/Tabs/index";

import { Account } from "@/features/you/components/Account/index";
import { ProfileEdit } from "@/features/you/components/ProfileEdit/index";
import { COPY } from "@/features/you/components/YourPage/YourPage.constants";
import { useYourPage } from "@/features/you/components/YourPage/YourPage.hooks";
import type {
  IYourPageView,
  IYourPageViewProps
} from "@/features/you/components/YourPage/YourPage.types";
import { YourRaids } from "@/features/you/components/YourRaids/index";

const NOTE = "m-0 mb-1.5 flex items-center gap-2 text-[13.5px] text-dim";

export function YourPageView({ view }: IYourPageViewProps) {
  const tabsItems = view.tabs.map((tab) => (
    <TabLink key={tab.id} to={tab.to} on={tab.on}>
      <Icon name={tab.icon} />
      {tab.label}
    </TabLink>
  ));

  return (
    <div>
      <ProfileHead
        profile={view.profile}
        tools={
          <>
            <ArmoryLink profile={view.profile} />
            <LinkButton size='small' to='/me/edit'>
              <Icon name='edit' />
              {COPY.editProfile}
            </LinkButton>
          </>
        }
      />
      <Tabs aria-label={COPY.navLabel}>{tabsItems}</Tabs>
      {view.part === "profile" && <ProfilePart view={view} />}
      {view.part === "raids" && (
        <div>
          <YourRaids />
          <Loading />
        </div>
      )}
      {view.part === "account" && <Account community={view.community} />}
    </div>
  );
}

function ProfilePart({ view }: { view: IYourPageView }) {
  return (
    <>
      <p className={NOTE}>
        <Icon name='users' />
        {COPY.seeingPrefix} {view.community} {COPY.seeingSuffix}
      </p>
      <ProfileBody
        profile={view.profile}
        community={view.communityName}
        full
        own
      />
    </>
  );
}

export function YourPage() {
  const route = useYourPage();

  if (route === null) {
    return null;
  }

  if (route.kind === "welcome") {
    return <Navigate to={COPY.welcome} replace />;
  }

  if (route.kind === "edit") {
    return <ProfileEdit mine={route.mine} adding={route.adding} />;
  }

  return <YourPageView view={route.view} />;
}

export default YourPage;
