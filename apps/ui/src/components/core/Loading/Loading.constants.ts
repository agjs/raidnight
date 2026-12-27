/** How long data may be on its way before the outline shows, so a page that is there at once does not flicker. */
export const LOADING_SHOW_AFTER_MS = 200;

/**
 * How long nothing may be on its way before the wait counts as over. One answer often starts the next request (the
 * session, then the page), and the outline must not blink between the two.
 */
export const LOADING_REST_MS = 120;

/** Shown only while it is the one thing in its place: whatever a page puts beside it hides it, with no state. */
export const LOADING_CLASS = "hidden only:block";
