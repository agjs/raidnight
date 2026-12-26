import { createBlizzardClient } from "../clients/blizzard/blizzard-client";
import { createWclClient } from "../clients/wcl/wcl-client";
import { blizzardConfig, wclConfig } from "../config/integrations";
import { type IIntegrationDeps } from "./integration-sweeps.types";

// The Blizzard API for a sweep: the injected one (tests), else a client when its keys are set, else null.
export function blizzardApiFor(deps: IIntegrationDeps) {
  if (deps.blizzard !== undefined) {
    return deps.blizzard;
  }

  const config = blizzardConfig();

  return config ? createBlizzardClient(config) : null;
}

// The Warcraft Logs API for a sweep: the injected one (tests), else a client when its keys are set, else null.
export function wclApiFor(deps: IIntegrationDeps) {
  if (deps.wcl !== undefined) {
    return deps.wcl;
  }

  const config = wclConfig();

  return config ? createWclClient(config) : null;
}
