// The community page block: shows nothing until the saved page has loaded.
import { useLoadedCommunity } from "@/features/lead/components/SettingsCommunity/SettingsCommunity.hooks";
import type { ISettingsCommunityViewProps } from "@/features/lead/components/SettingsCommunity/SettingsCommunity.types";
import { SettingsCommunityForm } from "@/features/lead/components/SettingsCommunityForm/index";

export function SettingsCommunityView({ view }: ISettingsCommunityViewProps) {
  if (view === undefined) {
    return null;
  }

  return <SettingsCommunityForm initial={view} />;
}

export function SettingsCommunity() {
  const view = useLoadedCommunity();

  return <SettingsCommunityView view={view} />;
}

export default SettingsCommunity;
