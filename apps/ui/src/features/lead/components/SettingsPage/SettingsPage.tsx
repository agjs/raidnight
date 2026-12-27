// The community's settings, for its admins: its name and page, the invite link, leaders and helpers, and the raid rules.
import { Navigate } from "react-router-dom";

import { Loading } from "@/components/core/Loading/index";
import { PageHero } from "@/components/core/PageHero/index";
import { Cap } from "@/components/ui/Cap/index";

import { Settings } from "@/features/lead/components/Settings/index";
import { COPY } from "@/features/lead/components/SettingsPage/SettingsPage.constants";
import { useSettingsPage } from "@/features/lead/components/SettingsPage/SettingsPage.hooks";
import type { ISettingsPageViewProps } from "@/features/lead/components/SettingsPage/SettingsPage.types";

export function SettingsPageView({ view }: ISettingsPageViewProps) {
  if (!view.isLoaded) {
    return null;
  }

  if (!view.canManage) {
    return <Navigate to='/raid' replace />;
  }

  return (
    <>
      <PageHero art='hero-settings'>
        <Cap gap='sm'>{view.communityName}</Cap>
        <h1>{COPY.title}</h1>
        <p>{COPY.intro}</p>
      </PageHero>
      <div className='mb-9'>
        <Settings />
        <Loading />
      </div>
    </>
  );
}

export function SettingsPage() {
  const view = useSettingsPage();

  return <SettingsPageView view={view} />;
}

export default SettingsPage;
