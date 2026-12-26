import {
  SHELL_COPY,
  SHELL_PATHS
} from "@/components/core/AppShell/AppShell.constants";
import type { ILogoLink } from "@/components/core/BareShell/BareShell.types";

/** Where the logo of a bare page goes, and what it is called: the home page. */
export function useLogoLink(): ILogoLink {
  return { to: SHELL_PATHS.home, label: SHELL_COPY.home };
}
