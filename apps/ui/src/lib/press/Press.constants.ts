/** How long a press may run before the spinner shows, so an action that is done at once does not flicker. */
export const SPINNER_DELAY_MS = 150;

/** The least time a spinner that was shown stays, so it does not blink. */
export const SPINNER_MIN_MS = 300;

/** How long after a press the page leaving still counts as caused by it. */
export const LEAVE_WATCH_MS = 1000;

/** A page that never left (a download, a cancelled load) lets go of its control after this long. */
export const LEAVE_GIVE_UP_MS = 10_000;
