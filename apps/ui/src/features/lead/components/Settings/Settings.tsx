// Settings: the rules every raid follows. Leaders change a line-up per boss on the raid page.
import { useLoadedSettings } from "@/features/lead/components/Settings/Settings.hooks";
import type { ISettingsViewProps } from "@/features/lead/components/Settings/Settings.types";
import { SettingsForm } from "@/features/lead/components/SettingsForm/index";

export function SettingsView({ view }: ISettingsViewProps) {
  if (view === undefined) {
    return null;
  }

  return <SettingsForm initial={view} />;
}

export function Settings() {
  const view = useLoadedSettings();

  return <SettingsView view={view} />;
}

export default Settings;
