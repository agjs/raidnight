/**
 * First-time setup: your character, when you can raid, and how a raid week goes from here.
 */
import { useSetupData } from "@/features/setup/components/Setup/Setup.hooks";
import { SetupFlow } from "@/features/setup/components/SetupFlow/index";

export function Setup() {
  const data = useSetupData();

  if (data === null) {
    return null;
  }

  return (
    <SetupFlow
      initial={data.initial}
      specs={data.specs}
      usual={data.usual}
      adding={data.adding}
      startStep={data.startStep}
    />
  );
}

export default Setup;
