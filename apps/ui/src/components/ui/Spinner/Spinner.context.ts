import { createContext } from "react";

import { SPINNER_LOOK } from "./Spinner.constants";
import type { ISpinnerLook } from "./Spinner.types";

/**
 * The look every spinner under it takes when it is given none. The controls that show a spinner pass no look, so
 * this is how a story (or one day the app) chooses it for all of them at once. Outside a provider it is the ring.
 */
export const SpinnerLookContext = createContext<ISpinnerLook>(SPINNER_LOOK);
