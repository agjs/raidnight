import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useSession } from "@/lib/session/Session.queries";

import type { IStartRaidButtonView } from "@/components/core/StartRaidButton/StartRaidButton.types";
import { canStartRaid } from "@/components/core/StartRaidButton/StartRaidButton.utils";

/** Only a signed-in leader starts a raid; everyone else gets no button. */
export function useStartRaidButton(): IStartRaidButtonView {
  const { data: session } = useSession();
  const [isStarting, setIsStarting] = useState(false);
  const navigate = useNavigate();

  const onStarted = (raidId: string) => {
    setIsStarting(false);
    void navigate(`/organize?raid=${encodeURIComponent(raidId)}`);
  };

  return {
    isVisible: canStartRaid(session),
    isStarting,
    onOpen: () => {
      setIsStarting(true);
    },
    onClose: () => {
      setIsStarting(false);
    },
    onStarted
  };
}
