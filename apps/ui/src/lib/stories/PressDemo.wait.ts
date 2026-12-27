/** A promise that is kept after `ms`: the stories' stand-in for a request. */
export function waitFor(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** A promise that is never kept: a request that stays under way. */
export function waitForever(): Promise<void> {
  return new Promise(() => undefined);
}
